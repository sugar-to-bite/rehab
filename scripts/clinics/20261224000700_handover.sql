-- Each assignment has its own receipt. A return to a previous therapist is
-- a new event, even when the previous notice was never read.
alter table rehab_private.office_events add column seen_at timestamptz;
create index latest_assignment on rehab_private.office_events(studio,card,id desc)
  where operation='assign';

create or replace function rehab_private.assignment_notices(studio uuid,target uuid,receipt text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  viewer_id uuid:=auth.uid();
begin
  perform rehab_private.check_access(studio);
  if not exists(select from public.practice_memberships m where m.practice_id=studio
    and m.user_id=viewer_id and m.role='therapist' and not m.suspended)
    then raise insufficient_privilege; end if;
  if receipt is not null then
    update rehab_private.office_events e set seen_at=clock_timestamp()
    where e.studio=assignment_notices.studio and e.card=target and e.operation='assign'
      and e.next_therapist=viewer_id and e.id::text=receipt and e.seen_at is null
      and e.id=(select max(h.id) from rehab_private.office_events h
        where h.studio=e.studio and h.card=e.card and h.operation='assign')
      and exists(select from public.patient_cards c where c.id=e.card and c.practice_id=e.studio
        and c.therapist_id=viewer_id and not c.archived and rehab_private.open_card(c.id));
    if not found then raise insufficient_privilege; end if;
    return '[]';
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'card',c.id,'name',c.full_name,'receipt',e.id::text,
      'review',e.previous_therapist is not null,'at',e.at
    ) order by e.id desc),'[]')
    from public.patient_cards c cross join lateral (
      select h.* from rehab_private.office_events h
      where h.studio=c.practice_id and h.card=c.id and h.operation='assign'
      order by h.id desc limit 1
    ) e
    where c.practice_id=assignment_notices.studio and c.therapist_id=viewer_id and e.next_therapist=viewer_id
      and not c.archived and e.seen_at is null and (target is null or target=c.id)
      and rehab_private.open_card(c.id));
end $$;
create function public.assignment_notices(studio uuid,target uuid default null,receipt text default null)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.assignment_notices($1,$2,$3)
$$;
revoke all on function public.assignment_notices,rehab_private.assignment_notices from public,anon;
grant execute on function public.assignment_notices,rehab_private.assignment_notices to authenticated;

-- Keep inherited exercise snapshots usable when editing this card. Capture
-- them before the writer replaces a draft. No access to another library.
create or replace function rehab_private.write_plan_core(studio uuid, card uuid, expected uuid, operation text, body jsonb, approved boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  owner_name text;
  owner_card public.patient_cards%rowtype;
  plan rehab_private.rehab_plans%rowtype;
  v rehab_private.plan_versions%rowtype;
  inherited jsonb;
  item jsonb;
  day_index integer;
  pos integer := 0;
  publishing boolean := operation='publish';
  new_revision uuid := gen_random_uuid();
  action_name text;
begin
  select * into owner_card from public.patient_cards
    where id=card and practice_id=studio and therapist_id=actor and not archived for update;
  if not found then raise exception 'forbidden' using errcode='42501'; end if;
  select coalesce(nullif(left(btrim(raw_user_meta_data->>'full_name'),100),''),'Fisioterapista '||left(actor::text,8))
    into owner_name from auth.users where id=actor;
  select * into plan from rehab_private.rehab_plans where card_id=card and state<>'closed' for update;
  if plan.revision is distinct from expected then raise exception 'stale'; end if;

  if operation in ('pause','resume','close') then
    select * into v from rehab_private.plan_versions where plan_id=plan.id and published_at is not null
      order by version desc limit 1;
    if not found or (operation='pause' and plan.state<>'open') or (operation='resume' and plan.state<>'paused')
      then raise exception 'invalid transition'; end if;
    update rehab_private.rehab_plans set state=case operation when 'pause' then 'paused'
      when 'resume' then 'open' else 'closed' end where id=plan.id;
    action_name:=operation;
  elsif operation in ('save','publish') then
    if plan.state='paused' then raise exception 'paused'; end if;
    if publishing and (approved is not true or owner_card.patient_id is null) then raise exception 'approval required'; end if;
    if body is null or octet_length(body::text)>400000 or jsonb_typeof(body->'items') is distinct from 'array'
       or jsonb_array_length(body->'items')>40 then raise exception 'invalid plan'; end if;
    if plan.id is null then
      insert into rehab_private.rehab_plans(card_id) values(card) returning * into plan;
    end if;
    select coalesce(max(version),0)+1 into v.version from rehab_private.plan_versions
      where plan_id=plan.id and published_at is not null;
    -- Solo la bozza può essere sostituita. Le versioni pubblicate non vengono aggiornate.
    select coalesce(jsonb_agg(distinct (x.snapshot - array['sets','reps','seconds','rest','load','notes'])),'[]')
      into inherited from rehab_private.plan_exercises x
      join rehab_private.plan_versions pv on pv.id=x.version_id
      join rehab_private.rehab_plans rp on rp.id=pv.plan_id
      where rp.card_id=owner_card.id;
    delete from rehab_private.plan_versions where plan_id=plan.id and published_at is null;
    insert into rehab_private.plan_versions(plan_id,version,published_at,author,objective,phase,restrictions,starts,weeks)
      values(plan.id,v.version,case when publishing then now() end,owner_name,btrim(body->>'objective'),
        body->>'phase',body->>'restrictions',(body->>'starts')::date,(body->>'weeks')::int)
      returning * into v;
    if publishing and (length(btrim(v.phase))=0 or jsonb_array_length(body->'items')=0)
      then raise exception 'incomplete'; end if;
    for item in select value from jsonb_array_elements(body->'items') loop
      pos:=pos+1;
      if not exists (select 1 from public.exercises where id=(item->>'id')::uuid and practice_id=studio and therapist_id=actor)
        and not exists (
          select from jsonb_array_elements(inherited) prior
          where prior = (item - array['sets','reps','seconds','rest','load','notes','days'])
        )
        then raise exception 'exercise denied' using errcode='42501'; end if;
      if coalesce(length(btrim(item->>'name')),0)=0 or coalesce(length(btrim(item->>'instructions')),0)=0
        or coalesce(item->>'video','') !~ '^(https://[^[:space:]]+)?$'
        or coalesce((item->>'sets')::int,0) not between 1 and 999
        or coalesce((item->>'rest')::int,-1) not between 0 and 86400
        or coalesce((item->>'reps')::int,0) not between 0 and 9999
        or coalesce((item->>'seconds')::int,0) not between 0 and 86400
        or (coalesce((item->>'reps')::int,0)=0 and coalesce((item->>'seconds')::int,0)=0)
        or jsonb_typeof(item->'days') is distinct from 'array'
        or (publishing and jsonb_array_length(item->'days')=0) then raise exception 'invalid exercise'; end if;
      insert into rehab_private.plan_exercises values(v.id,pos,jsonb_build_object(
        'id',item->>'id','name',item->>'name','instructions',item->>'instructions',
        'description',item->>'description','region',item->>'region','equipment',item->>'equipment',
        'variants',item->>'variants','video',item->>'video','sets',(item->>'sets')::int,
        'reps',coalesce((item->>'reps')::int,0),'seconds',coalesce((item->>'seconds')::int,0),
        'rest',(item->>'rest')::int,'load',item->>'load','notes',item->>'notes'));
      for day_index in select value::int from jsonb_array_elements_text(item->'days') loop
        if day_index not between 0 and v.weeks*7-1 then raise exception 'invalid date'; end if;
        insert into rehab_private.plan_sessions values(v.id,v.starts+day_index) on conflict do nothing;
        insert into rehab_private.session_exercises values(v.id,v.starts+day_index,pos);
      end loop;
    end loop;
    insert into rehab_private.plan_events(plan_id,version,actor,author,action)
      values(plan.id,v.version,actor,owner_name,case when expected is null then 'create' when v.version>1 then 'revise' else 'edit' end);
    if publishing then
      insert into rehab_private.plan_events(plan_id,version,actor,author,action) values(plan.id,v.version,actor,owner_name,'approve');
    end if;
    action_name:=operation;
  else raise exception 'unknown operation'; end if;
  update rehab_private.rehab_plans set revision=new_revision where id=plan.id;
  insert into rehab_private.plan_events(plan_id,version,actor,author,action) values(plan.id,v.version,actor,owner_name,action_name);
  return new_revision;
end $$;
