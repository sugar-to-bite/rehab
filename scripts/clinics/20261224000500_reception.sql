-- Dedicated clinic stack. A card can precede both assignment and activation.
alter table public.patient_cards
  alter column therapist_id drop not null,
  add constraint clinic_patient_email unique(practice_id,email),
  add constraint linked_requires_assignment check(patient_id is null or therapist_id is not null),
  add column office_version uuid not null default gen_random_uuid(),
  add column invited_by uuid,
  add column sent_at timestamptz,
  drop constraint patient_cards_practice_id_therapist_id_patient_id_fkey,
  add foreign key(practice_id,therapist_id,patient_id)
    references public.care_assignments(practice_id,therapist_id,patient_id) on update cascade on delete restrict;
create unique index single_care_team on public.care_assignments(practice_id,patient_id) where revoked_at is null;
create table rehab_private.office_events(
  id bigint generated always as identity primary key,
  at timestamptz not null default clock_timestamp(),
  studio uuid not null, card uuid not null, actor uuid not null, operation text not null,
  previous_therapist uuid, next_therapist uuid
);
alter table rehab_private.office_events enable row level security;
revoke all on rehab_private.office_events from public,anon,authenticated;
create index office_card_history on rehab_private.office_events(studio,card,id desc);

-- A reserved patient address must never become a staff invitation.
create function rehab_private.exclude_patient_address() returns trigger
language plpgsql set search_path='' as $$
begin
  if exists(select from public.patient_cards where practice_id=new.studio and email=new.email)
    then raise exception 'reserved address' using errcode='23505'; end if;
  return new;
end $$;
revoke all on function rehab_private.exclude_patient_address from public,anon,authenticated;
create trigger exclude_patient_address before insert on rehab_private.staff_invites
  for each row execute function rehab_private.exclude_patient_address();

create or replace function rehab_private.open_card(cid uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists (
    select from public.patient_cards c where c.id=cid
      and rehab_private.active_member(c.practice_id,c.therapist_id)
      and auth.uid() in (c.therapist_id,c.patient_id)
      and (c.patient_id is null or (rehab_private.active_member(c.practice_id,c.patient_id)
        and exists(select from public.care_assignments a where a.practice_id=c.practice_id
          and a.patient_id=c.patient_id and a.therapist_id=c.therapist_id and a.revoked_at is null)))
  )
$$;

create function rehab_private.reception(studio uuid,operation text,body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  item public.patient_cards;
  therapist uuid;
  previous uuid;
  person text:=btrim(body->>'name');
  address text:=lower(btrim(body->>'email'));
  technical text;
  result jsonb:='{}';
begin
  if operation='list' then
    perform pg_advisory_xact_lock_shared(hashtextextended(studio::text,6));
  else
    perform pg_advisory_xact_lock(hashtextextended(studio::text,6));
  end if;
  if not rehab_private.live_session() or not exists(select from public.practice_memberships
    where practice_id=studio and user_id=actor and role='secretary' and not suspended)
    then raise insufficient_privilege; end if;
  if operation='list' then
    return jsonb_build_object(
      'therapists',(select coalesce(jsonb_agg(jsonb_build_object('id',m.user_id,'email',a.email)
        order by a.email),'[]') from public.practice_memberships m
        join public.clinic_accounts a using(practice_id,user_id)
        where m.practice_id=studio and m.role='therapist' and not m.suspended),
      'cards',(select coalesce(jsonb_agg(jsonb_build_object(
        'id',c.id,'version',c.office_version,'name',c.full_name,'email',c.email,
        'therapist',c.therapist_id,'contact',a.email,'suspended',coalesce(m.suspended,false),
        'active',c.patient_id is not null,'expires',c.expires_at,'archived',c.archived
      ) order by c.full_name,c.id),'[]') from public.patient_cards c
        left join public.practice_memberships m on m.practice_id=c.practice_id and m.user_id=c.therapist_id
        left join public.clinic_accounts a on a.user_id=m.user_id where c.practice_id=studio));
  end if;
  if operation<>'create' then
    select * into item from public.patient_cards where practice_id=studio and id=(body->>'id')::uuid for update;
    if not found or item.archived or item.office_version is distinct from (body->>'version')::uuid
      then return '{"error":"stale"}'; end if;
    previous:=item.therapist_id;
  end if;
  if operation in ('create','edit') then
    if person is null or length(person) not between 1 and 100 or address is null
      or length(address)>254 or address !~ '^[a-z0-9._+-]+@example[.]test$'
      then return '{"error":"invalid"}'; end if;
    if item.email is distinct from address then
      if item.patient_id is not null or item.invite_hash is not null then return '{"error":"locked"}'; end if;
      if exists(select from public.clinic_accounts where practice_id=studio and email=address and user_id is not null)
        or exists(select from rehab_private.staff_invites i where i.studio=reception.studio
          and i.email=address and i.state='pending') then return '{"error":"duplicate"}'; end if;
    end if;
    if operation='create' then
      insert into public.patient_cards(practice_id,full_name,email) values(studio,person,address)
        returning * into item;
    else
      update public.patient_cards set full_name=person,email=address where id=item.id;
    end if;
  elsif operation='assign' then
    therapist:=(body->>'therapist')::uuid;
    if therapist=previous or not exists(select from public.practice_memberships where practice_id=studio
      and user_id=therapist and role='therapist' and not suspended) then return '{"error":"therapist"}'; end if;
    if item.patient_id is null then
      update public.patient_cards set therapist_id=therapist where id=item.id;
    else
      -- Cascading the assignment key preserves the card, plans and events.
      update public.care_assignments set therapist_id=therapist where practice_id=studio
        and therapist_id=previous and patient_id=item.patient_id and revoked_at is null;
      if not found then return '{"error":"stale"}'; end if;
    end if;
    item.therapist_id:=therapist;
  elsif operation in ('invite','renew') then
    if item.patient_id is not null or not rehab_private.active_member(studio,item.therapist_id)
      then return '{"error":"therapist"}'; end if;
    if (operation='invite')<>(item.invite_hash is null) then return '{"error":"stale"}'; end if;
    if item.sent_at>clock_timestamp()-interval '60 seconds' then return '{"error":"wait"}'; end if;
    if exists(select from rehab_private.staff_invites i where i.studio=reception.studio
      and i.email=item.email and i.state='pending') then return '{"error":"duplicate"}'; end if;
    insert into public.clinic_accounts as a(practice_id,email) values(studio,item.email)
      on conflict(practice_id,email) do update set alias=excluded.alias where a.user_id is null
      returning alias into technical;
    if not found then return '{"error":"duplicate"}'; end if;
    update public.patient_cards set invite_hash=sha256(convert_to(technical,'UTF8')),invited_by=actor,
      sent_at=clock_timestamp(),expires_at=clock_timestamp()+interval '10 minutes' where id=item.id;
    result:=jsonb_build_object('alias',technical);
  elsif operation in ('cancel','failed') and item.invite_hash is not null then
    update public.patient_cards set invite_hash=null,expires_at=null,invited_by=null where id=item.id;
  else raise insufficient_privilege;
  end if;
  update public.patient_cards set office_version=gen_random_uuid() where id=item.id returning office_version into item.office_version;
  insert into rehab_private.office_events(studio,card,actor,operation,previous_therapist,next_therapist)
    values(studio,item.id,actor,operation,previous,item.therapist_id);
  return result||jsonb_build_object('id',item.id,'version',item.office_version);
end $$;

create function public.reception(studio uuid,operation text,body jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.reception($1,$2,$3)
$$;
create function rehab_private.activate_clinic(studio uuid) returns void
language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  item public.patient_cards;
begin
  perform pg_advisory_xact_lock(hashtextextended(studio::text,6));
  select c.* into item from public.patient_cards c
    join public.clinic_accounts a on a.practice_id=c.practice_id and a.email=c.email
    join auth.users u on u.email=a.alias and u.id=actor
    join auth.sessions s on s.user_id=actor and s.id=(auth.jwt()->>'session_id')::uuid
    where c.practice_id=studio and a.user_id is null and c.patient_id is null and not c.archived
      and c.invite_hash=sha256(convert_to(a.alias,'UTF8')) and c.expires_at>clock_timestamp()
      and u.email_confirmed_at is not null and coalesce(u.encrypted_password,'')<>''
      and rehab_private.active_member(studio,c.therapist_id)
      and rehab_private.active_member(studio,c.invited_by) for update of c;
  if not found then
    perform rehab_private.activate_staff(studio);
    return;
  end if;
  update public.clinic_accounts set user_id=actor where practice_id=studio and email=item.email;
  insert into public.practice_memberships(practice_id,user_id,role) values(studio,actor,'patient');
  -- Existing sync_assignment links the reserved card and consumes the code.
  insert into public.care_assignments(practice_id,therapist_id,patient_id) values(studio,item.therapist_id,actor);
  update public.patient_cards set office_version=gen_random_uuid(),invited_by=null
    where id=item.id and patient_id=actor;
  if not found then raise insufficient_privilege; end if;
  insert into rehab_private.office_events(studio,card,actor,operation,next_therapist)
    values(studio,item.id,actor,'activate',item.therapist_id);
end $$;
create function public.activate_clinic(studio uuid) returns void language sql security invoker set search_path='' as $$
  select rehab_private.activate_clinic($1)
$$;
revoke all on function public.reception,rehab_private.reception,public.activate_clinic,rehab_private.activate_clinic from public,anon;
grant execute on function public.reception,rehab_private.reception,public.activate_clinic,rehab_private.activate_clinic to authenticated;
