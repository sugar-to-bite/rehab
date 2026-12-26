-- The card is permanent. An episode can span several plans.
create table rehab_private.care_episodes (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.patient_cards(id),
  opened_at timestamptz not null default clock_timestamp(),
  archived_at timestamptz,
  unique(card_id,id)
);
alter table rehab_private.care_episodes enable row level security;
revoke all on rehab_private.care_episodes from public,anon,authenticated;
create unique index one_current_episode on rehab_private.care_episodes(card_id)
  where archived_at is null;
insert into rehab_private.care_episodes(card_id,archived_at)
  select id,case when archived then clock_timestamp() end from public.patient_cards;
alter table rehab_private.rehab_plans add column episode_id uuid;
update rehab_private.rehab_plans p set episode_id=e.id
  from rehab_private.care_episodes e where e.card_id=p.card_id;
alter table rehab_private.rehab_plans alter column episode_id set not null,
  add foreign key(card_id,episode_id) references rehab_private.care_episodes(card_id,id);

create function rehab_private.link_episode() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  select id into strict new.episode_id from rehab_private.care_episodes
    where card_id=new.card_id and archived_at is null for update;
  return new;
end $$;
revoke all on function rehab_private.link_episode from public,anon,authenticated;
create trigger link_episode before insert on rehab_private.rehab_plans
  for each row execute function rehab_private.link_episode();

-- Only fixtures mark discharge until FU-03. Closing a plan alone is insufficient.
create function rehab_private.sync_episode() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_op='UPDATE' and old.archived=new.archived then return new; end if;
  if new.archived then
    if tg_op='INSERT' or exists(select from rehab_private.rehab_plans
      where card_id=new.id and state<>'closed') then raise exception 'unfinished episode'; end if;
    update rehab_private.care_episodes set archived_at=clock_timestamp()
      where card_id=new.id and archived_at is null;
    if not found then raise exception 'missing episode'; end if;
    update public.patient_cards set office_version=gen_random_uuid() where id=new.id;
  else
    insert into rehab_private.care_episodes(card_id) values(new.id);
  end if;
  return new;
end $$;
revoke all on function rehab_private.sync_episode from public,anon,authenticated;
create trigger sync_episode after insert or update of archived on public.patient_cards
  for each row execute function rehab_private.sync_episode();

-- Reuse reception's clinic lock, secretary check, version check, assignment
-- cascade and notification. A return also permits the previous therapist.
do $$
declare
  source text:=pg_get_functiondef('rehab_private.reception(uuid,text,jsonb)'::regprocedure);
begin
  source:=replace(source,'or item.archived or','or item.archived is distinct from (operation=''reactivate'') or');
  source:=replace(source,$old$elsif operation='assign' then$old$,
    $new$elsif operation in ('assign','reactivate') then$new$);
  source:=replace(source,'if therapist=previous or',
    $new$if (operation='assign' and therapist=previous) or$new$);
  source:=replace(source,'item.therapist_id:=therapist;',$new$
    item.therapist_id:=therapist;
    if operation='reactivate' then
      update public.patient_cards set archived=false where id=item.id;
      insert into rehab_private.office_events(studio,card,actor,operation,previous_therapist,next_therapist)
        values(studio,item.id,actor,'reactivate',previous,therapist);
      operation:='assign';
    end if;$new$);
  if source not like '%item.archived is distinct%' or source not like '%operation in (''assign'',''reactivate'')%'
    or source not like '%and therapist=previous%' or source not like '%set archived=false%'
    then raise exception 'Unexpected reception definition'; end if;
  execute source;
end $$;
