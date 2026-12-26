-- Canonical S8/S9 schema for fresh databases. Existing local stacks already ran these 12 steps.
do $clinics$
begin
  if to_regclass('public.clinic_accounts') is not null then return; end if;
  execute $baseline$
-- 20261224000100_clinics.sql
-- Dedicated local database only. Never infer ownership from historical memberships.
alter table public.practices add column slug text not null unique
  check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$');
create table public.clinic_accounts (
  practice_id uuid not null references public.practices,
  email text not null check (email=lower(trim(email)) and length(email) between 3 and 254),
  alias text not null unique default (gen_random_uuid()::text || '@auth.example.test'),
  user_id uuid unique references auth.users,
  primary key (practice_id,email),
  unique (practice_id,user_id)
);
alter table public.clinic_accounts enable row level security;
revoke all on public.clinic_accounts from public,anon,authenticated;
grant select,insert,update on public.clinic_accounts to service_role;
alter table public.practice_memberships add constraint one_clinic unique(user_id),
  add constraint clinic_identity foreign key(practice_id,user_id)
    references public.clinic_accounts(practice_id,user_id);

create or replace function rehab_private.sync_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.patient_cards(practice_id,therapist_id,patient_id,full_name,email)
    select practice_id,new.therapist_id,user_id,split_part(email,'@',1),email
    from public.clinic_accounts where user_id=new.patient_id and practice_id=new.practice_id
  on conflict (practice_id,therapist_id,email) do update
    set patient_id=excluded.patient_id,invite_hash=null,expires_at=null
    where patient_cards.patient_id is null;
  if not found then raise exception 'account conflict'; end if;
  return new;
end $$;

-- Keep existing RPC checks and event history, resolving only contact addresses.
create view rehab_private.clinic_contacts as
  select a.user_id as id,a.email,u.email_confirmed_at
  from public.clinic_accounts a join auth.users u on u.id=a.user_id;
revoke all on rehab_private.clinic_contacts from public,anon,authenticated;
do $$
declare fn regprocedure;
begin
  foreach fn in array array['rehab_private.access_console(uuid,text,jsonb)'::regprocedure,
      'rehab_private.accept_invite_core(text)'::regprocedure] loop
    execute replace(pg_get_functiondef(fn),'auth.users','rehab_private.clinic_contacts');
  end loop;
end $$;

-- 20261224000200_roles.sql
-- S8-03. Only the dedicated clinic stack uses this role model.
alter table public.practice_memberships
  drop constraint practice_memberships_role_check,
  add constraint practice_memberships_role_check
    check (role in ('patient','admin','therapist','secretary')),
  add constraint admin_requires_grant check (role <> 'admin' or is_admin);

-- An unlinked record is not an assignment. The existing active-session,
-- suspension and revocation checks remain mandatory for all clinical writes.
create or replace function rehab_private.open_card(cid uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists (
    select from public.patient_cards c
    join public.care_assignments a using(practice_id,therapist_id,patient_id)
    where c.id=cid and a.revoked_at is null and auth.uid() in (c.therapist_id,c.patient_id)
      and rehab_private.active_member(c.practice_id,c.therapist_id)
      and rehab_private.active_member(c.practice_id,c.patient_id)
  )
$$;

-- Retire pre-clinic self-assignment, QR invitations and termination by therapists.
revoke execute on function public.manage_card,rehab_private.manage_card,
  public.accept_invite,rehab_private.accept_invite from public,anon,authenticated;
alter function rehab_private.access_console(uuid,text,jsonb) rename to personnel_console;
revoke execute on function rehab_private.personnel_console from public,anon,authenticated;
create function rehab_private.access_console(studio uuid,operation text,body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not rehab_private.live_session() or not exists (
    select from public.practice_memberships where practice_id=studio
      and user_id=auth.uid() and is_admin and not suspended
  ) then raise insufficient_privilege; end if;
  if operation is null or operation not in ('overview','grant','demote','suspend','reactivate')
    or (operation <> 'overview' and not exists (
      select from public.practice_memberships where practice_id=studio
      and user_id=(body->>'member')::uuid and role<>'patient'
    )) then raise insufficient_privilege; end if;
  return rehab_private.personnel_console(studio,operation,body);
end $$;
revoke all on function rehab_private.access_console from public,anon;
grant execute on function rehab_private.access_console to authenticated;

-- Administrative reads never expand open_card, the therapist RLS policies or
-- the clinical write RPCs. No invite hashes or authentication aliases leave SQL.
create function rehab_private.clinic_review(studio uuid, card uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  item public.patient_cards;
  today date := (now() at time zone 'Europe/Rome')::date;
begin
  perform rehab_private.check_access(studio);
  if not exists (select from public.practice_memberships
    where practice_id=studio and user_id=auth.uid() and is_admin and not suspended)
    then raise insufficient_privilege; end if;

  if card is null then
    return (select coalesce(jsonb_agg(jsonb_build_object(
      'id',c.id,'full_name',c.full_name,'email',c.email,'archived',c.archived,
      'assigned',c.therapist_id=auth.uid() and rehab_private.open_card(c.id)
    ) order by c.full_name,c.id),'[]')
    from public.patient_cards c where c.practice_id=studio);
  end if;
  select * into item from public.patient_cards where practice_id=studio and id=card;
  if not found then raise insufficient_privilege; end if;
  return jsonb_build_object(
    'patient',jsonb_build_object('id',item.id,'full_name',item.full_name,
      'email',item.email,'archived',item.archived,'patient_id',item.patient_id),
    'assessments',(select coalesce(jsonb_agg(a order by a.recorded_at desc),'[]')
      from public.clinical_assessments a where a.card_id=item.id),
    'plans',(select coalesce(jsonb_agg(jsonb_build_object(
      'id',p.id,'state',p.state,'revision',p.revision,
      'versions',(select coalesce(jsonb_agg(rehab_private.plan_document(v) order by v.version desc),'[]')
        from rehab_private.plan_versions v where v.plan_id=p.id),
      'events',(select coalesce(jsonb_agg(jsonb_build_object('action',e.action,
        'version',e.version,'author',e.author,'at',e.occurred_at) order by e.id desc),'[]')
        from rehab_private.plan_events e where e.plan_id=p.id)
      ) order by p.created_at desc),'[]') from rehab_private.rehab_plans p where p.card_id=item.id),
    'records',(select coalesce(jsonb_agg(jsonb_build_object(
      'plan',p.id,'day',k.d,'vid',v.id,'version',v.version,'objective',v.objective,'author',v.author,
      'changed',exists(select from rehab_private.plan_versions n where n.plan_id=p.id
        and n.published_at is not null and n.version>v.version),
      'restrictions',v.restrictions,'started',b.plan is not null,'stopped',coalesce(b.interrupted,false),
      'editable',false,'history',coalesce(b.history,'[]'),
      'items',(select coalesce(jsonb_agg(x.snapshot order by s.position),'[]')
        from rehab_private.session_exercises s join rehab_private.plan_exercises x using(version_id,position)
        where s.version_id=v.id and s.session_date=k.d)
      ) order by k.d desc,p.id),'[]')
      from rehab_private.rehab_plans p cross join lateral rehab_private.calendar(p.id,today) k
      join rehab_private.plan_versions v on v.id=k.version_key
      left join rehab_private.feedback b on b.plan=p.id and b.day=k.d where p.card_id=item.id)
  );
end $$;
create function public.clinic_review(studio uuid,card uuid default null)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.clinic_review($1,$2)
$$;
revoke all on function public.clinic_review,rehab_private.clinic_review from public,anon;
grant execute on function public.clinic_review,rehab_private.clinic_review to authenticated;

-- 20261224000300_console.sql
-- PL/pgSQL qualifies parameters with the original function name. Preserve
-- that name for the original body and point the public RPC at the role guard.
alter function rehab_private.access_console(uuid,text,jsonb) rename to guarded_console;
alter function rehab_private.personnel_console(uuid,text,jsonb) rename to access_console;
do $$
begin
  execute replace(pg_get_functiondef('rehab_private.guarded_console(uuid,text,jsonb)'::regprocedure),
    'rehab_private.personnel_console(', 'rehab_private.access_console(');
end $$;
create or replace function public.access_console(studio uuid,operation text,body jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.guarded_console($1,$2,$3)
$$;

-- 20261224000400_staff.sql
-- Local clinics only. Re-enabling a member must not revive an old session.
alter table public.practice_memberships add column access_since timestamptz not null default '-infinity';
create or replace function rehab_private.live_session() returns boolean
language sql stable security definer set search_path='' as $$
  select exists (
    select from auth.sessions s join public.practice_memberships m on m.user_id=s.user_id
    where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid
      and not m.suspended and s.created_at >= m.access_since
  )
$$;

alter table rehab_private.staff_invites
  add column staff_role text not null default 'therapist' check(staff_role in ('therapist','secretary')),
  add column issued_at timestamptz not null default clock_timestamp();
create index staff_mail_interval on rehab_private.staff_invites(studio,email,issued_at);
create or replace function rehab_private.guard_staff_mail() returns trigger
language plpgsql set search_path='' as $$
begin
  if exists (select from rehab_private.staff_invites i where i.studio=new.studio and i.email=new.email
    and i.issued_at>clock_timestamp()-interval '60 seconds') then
    raise exception 'mail cooldown' using errcode='P0060';
  end if;
  return new;
end $$;

create or replace function rehab_private.guarded_console(studio uuid,operation text,body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  address text := lower(btrim(body->>'email'));
  requested text := body->>'role';
  invitation rehab_private.staff_invites;
  result jsonb;
  technical text;
  member uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(studio::text,6));
  if not rehab_private.live_session() or not exists (
    select from public.practice_memberships where practice_id=studio
      and user_id=actor and is_admin and not suspended
  ) then raise insufficient_privilege; end if;
  if operation='overview' then
    result:=rehab_private.access_console(studio,operation,body);
    result:=jsonb_set(result,'{members}',(select coalesce(jsonb_agg(m),'[]')
      from jsonb_array_elements(result->'members') m where m->>'role'<>'patient'));
    return jsonb_set(result,'{invites}',(select coalesce(jsonb_agg(jsonb_build_object(
      'id',i.id,'email',i.email,'role',i.staff_role,'expires',i.expires) order by i.issued_at desc),'[]')
      from rehab_private.staff_invites i where i.studio=guarded_console.studio and i.state='pending'));
  elsif operation in ('grant','demote','suspend','reactivate') then
    member:=(body->>'member')::uuid;
    if not exists(select from public.practice_memberships where practice_id=studio
      and user_id=member and role<>'patient') then raise insufficient_privilege; end if;
    result:=rehab_private.access_console(studio,operation,body);
    if operation in ('suspend','reactivate') and not (result ? 'error') then
      update public.practice_memberships set access_since=clock_timestamp()
        where practice_id=studio and user_id=member;
    end if;
    return result;
  elsif operation in ('renew','cancel','delivery_failed') then
    select * into invitation from rehab_private.staff_invites i
      where i.studio=guarded_console.studio and i.id=(body->>'invite')::uuid and state='pending' for update;
    if not found then return '{"error":"stale"}'; end if;
    address:=invitation.email;
    requested:=invitation.staff_role;
    update rehab_private.staff_invites set state='revoked' where id=invitation.id;
  elsif operation='invite' then
    if requested is null or requested not in ('therapist','secretary') or address is null
      or length(address)>254 or address !~ '^[a-z0-9._+-]+@example[.]test$'
      then raise insufficient_privilege; end if;
    if exists(select from rehab_private.staff_invites i where i.studio=guarded_console.studio
      and i.email=address and state='pending') then return '{"error":"pending"}'; end if;
  else raise insufficient_privilege;
  end if;

  if operation in ('invite','renew') then
    -- A new identity on every renewal makes old Auth codes unusable.
    insert into public.clinic_accounts as account(practice_id,email) values(studio,address)
      on conflict(practice_id,email) do update set alias=excluded.alias where account.user_id is null
      returning alias into technical;
    if not found then return '{"error":"member"}'; end if;
    insert into rehab_private.staff_invites(studio,email,staff_role,digest,expires,issuer)
      values(studio,address,requested,sha256(convert_to(technical,'UTF8')),clock_timestamp()+interval '10 minutes',actor)
      returning * into invitation;
    result:=jsonb_build_object('id',invitation.id,'alias',technical);
  else
    result:='{}';
  end if;
  insert into rehab_private.admin_events(studio,actor,recipient,action,outcome)
    values(studio,actor,address,operation,case when operation='delivery_failed' then 'failed' else 'ok' end);
  return result;
end $$;

-- A verified identity alone has no clinical permissions. Only its still-valid
-- invitation can create a membership, with the role stored by the issuer.
create function rehab_private.activate_staff(studio uuid) returns void
language plpgsql security definer set search_path='' as $$
declare
  invitation rehab_private.staff_invites;
  actor uuid := auth.uid();
begin
  perform pg_advisory_xact_lock(hashtextextended(studio::text,6));
  select i.* into invitation from rehab_private.staff_invites i
    join public.clinic_accounts a on a.practice_id=i.studio and a.email=i.email
    join auth.users u on u.email=a.alias and u.id=actor
    join public.practice_memberships m on m.practice_id=i.studio and m.user_id=i.issuer
    join auth.sessions s on s.user_id=u.id and s.id=(auth.jwt()->>'session_id')::uuid
    where i.studio=activate_staff.studio and i.state='pending' and i.expires>clock_timestamp()
      and a.user_id is null and i.digest=sha256(convert_to(a.alias,'UTF8'))
      and m.is_admin and not m.suspended and u.email_confirmed_at is not null
      and coalesce(u.encrypted_password,'')<>'' for update of i;
  if not found then raise insufficient_privilege; end if;
  update public.clinic_accounts set user_id=actor where practice_id=studio and email=invitation.email;
  insert into public.practice_memberships(practice_id,user_id,role)
    values(studio,actor,invitation.staff_role);
  update rehab_private.staff_invites set state='accepted' where id=invitation.id;
  insert into rehab_private.admin_events(studio,actor,recipient,action,outcome)
    values(studio,actor,invitation.email,'accept','ok');
end $$;
create function public.activate_staff(studio uuid) returns void language sql security invoker set search_path='' as $$
  select rehab_private.activate_staff($1)
$$;
revoke all on function public.activate_staff,rehab_private.activate_staff from public,anon;
grant execute on function public.activate_staff,rehab_private.activate_staff to authenticated;

-- 20261224000500_reception.sql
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

-- 20261224000600_registry.sql
-- Keep the same canonical spelling for every write, including direct RPC calls.
create function rehab_private.normalize_patient_name() returns trigger
language plpgsql set search_path='' as $$
begin
  new.full_name := btrim(regexp_replace(new.full_name,'[[:space:]]+',' ','g'));
  return new;
end $$;
revoke all on function rehab_private.normalize_patient_name from public,anon,authenticated;
create trigger normalize_patient_name before insert or update of full_name
  on public.patient_cards for each row execute function rehab_private.normalize_patient_name();

alter table public.patient_cards add constraint patient_email_local_part check (
  split_part(email,'@',1) ~ '^[a-z0-9_+-]+([.][a-z0-9_+-]+)*$'
  and length(split_part(email,'@',1)) <= 64
);

-- 20261224000700_handover.sql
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

-- 20261224000800_patient_invites.sql
-- The clinic stack accepts email codes only. No legacy registration lookup.
revoke execute on function public.registration_allowed,rehab_private.registration_allowed
  from public,anon,authenticated;

-- Remove the route to a cancelled code before the app can exchange it for
-- an Auth session. Activation already checks the card under the clinic lock.
create function rehab_private.invalidate_patient_alias() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  update public.clinic_accounts a set alias=default
    where a.practice_id=old.practice_id and a.email=old.email and a.user_id is null
      and sha256(convert_to(a.alias,'UTF8'))=old.invite_hash;
  return new;
end $$;
revoke all on function rehab_private.invalidate_patient_alias from public,anon,authenticated;
create trigger invalidate_patient_alias after update of invite_hash on public.patient_cards
  for each row when (old.invite_hash is not null and new.invite_hash is null and new.patient_id is null)
  execute function rehab_private.invalidate_patient_alias();

-- Expose only the next allowed send time, even after cancellation. Keep
-- authorization, the 60-second server check and the contact projection together.
do $$
declare
  original text := pg_get_functiondef('rehab_private.reception(uuid,text,jsonb)'::regprocedure);
  amended text;
begin
  amended:=replace(original, $old$'expires',c.expires_at,$old$,
    $new$'expires',c.expires_at,'retry_at',c.sent_at+interval '60 seconds',$new$);
  if amended=original then raise exception 'Unexpected reception projection'; end if;
  execute amended;
end $$;

-- 20261224173110_patient_return.sql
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

-- 20261224210947_clinic_contacts.sql
-- Only the isolated clinic stacks use these fictional contact details.
create table public.practice_contacts (
  practice_id uuid primary key references public.practices(id) on delete cascade,
  address text check (length(btrim(address)) between 1 and 200 and address !~ '[[:cntrl:]]'),
  phone text check (phone ~ '^[+][1-9][0-9]{6,14}$'),
  whatsapp text check (whatsapp ~ '^[+][1-9][0-9]{6,14}$'),
  email text check (length(email)<=254 and email ~ '^[A-Za-z0-9_+-]+([.][A-Za-z0-9_+-]+)*@([a-z0-9-]+[.])+[a-z]{2,63}$'),
  website text check (length(website)<=300 and website ~ '^https://([a-z0-9-]+[.])+[a-z]{2,63}(/[a-zA-Z0-9_./~-]*)?$'),
  hours text check (length(btrim(hours)) between 1 and 400),
  revision uuid not null default gen_random_uuid()
);
alter table public.practice_contacts enable row level security;
revoke all on public.practice_contacts from public,anon,authenticated;
grant select,update(address,phone,whatsapp,email,website,hours) on public.practice_contacts to authenticated;
grant select,insert,update on public.practice_contacts to service_role;
create policy read_contacts on public.practice_contacts for select to authenticated
  using ((select rehab_private.live_session()) and practice_id in (
    select practice_id from public.practice_memberships where user_id=(select auth.uid()) and not suspended
  ));
-- With no separate WITH CHECK, the same predicate is applied to the new row.
create policy manage_contacts on public.practice_contacts for update to authenticated
  using ((select rehab_private.live_session()) and practice_id in (
    select practice_id from public.practice_memberships where user_id=(select auth.uid()) and is_admin and not suspended
  ));

create function rehab_private.contact_revision() returns trigger
language plpgsql set search_path='' as $$
begin
  new.revision:=gen_random_uuid();
  return new;
end $$;
revoke all on function rehab_private.contact_revision from public,anon,authenticated;
create trigger contact_revision before update on public.practice_contacts
  for each row execute function rehab_private.contact_revision();

create function rehab_private.initial_contacts(sid uuid, slug text) returns void
language sql security invoker set search_path='' as $$
  insert into public.practice_contacts(practice_id,address,phone,whatsapp,email,website,hours)
  select sid,d.address,d.phone,d.whatsapp,'info@'||slug||'.example.test',
    'https://'||slug||'.example.test',d.hours
  from (values
    ('aurora','Via della Luce 12, Milano','+12025550121','+12025550122',E'Lun – Ven   08:00 – 19:00\nSab   09:00 – 13:00'),
    ('bosco','Via degli Abeti 8, Torino','+12025550131','+12025550132',E'Lun – Ven   09:00 – 18:00\nSab e Dom   Chiuso')
  ) as d(code,address,phone,whatsapp,hours) where d.code=slug;
  insert into public.practice_contacts(practice_id) values(sid) on conflict do nothing;
$$;
create function rehab_private.seed_contacts() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  perform rehab_private.initial_contacts(new.id,new.slug);
  return new;
end $$;
revoke all on function rehab_private.initial_contacts,rehab_private.seed_contacts from public,anon,authenticated;
grant execute on function rehab_private.initial_contacts to service_role;
create trigger seed_contacts after insert on public.practices
  for each row execute function rehab_private.seed_contacts();
select rehab_private.initial_contacts(id,slug) from public.practices;

-- 20261224211108_contacts_provision.sql
-- The operator can insert practices, but has no usage on rehab_private.
-- Move only the invoker helper. Its existing EXECUTE grant is service_role only.
alter function rehab_private.initial_contacts(uuid,text) set schema public;
create or replace function rehab_private.seed_contacts() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  perform public.initial_contacts(new.id,new.slug);
  return new;
end $$;

-- 20261224233801_clinic_dashboard.sql
-- Aggregate only. The caller must hold a current admin grant in this practice.
create function rehab_private.clinic_dashboard(studio uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  today date := (now() at time zone 'Europe/Rome')::date;
  month_start date := date_trunc('month',today::timestamp)::date;
begin
  perform rehab_private.check_access(studio);
  if not exists(select from public.practice_memberships m
      where m.practice_id=studio and m.user_id=auth.uid() and m.is_admin and not m.suspended)
    then raise insufficient_privilege; end if;
  return (
    with cards as (
      select id,archived from public.patient_cards where practice_id=studio
    ), plans as (
      select p.id,p.state,c.archived,
        (select min(v.published_at) at time zone 'Europe/Rome'
          from rehab_private.plan_versions v where v.plan_id=p.id)::date as published,
        (select min(e.occurred_at) at time zone 'Europe/Rome'
          from rehab_private.plan_events e where e.plan_id=p.id and e.action='close')::date as closed
      from cards c join rehab_private.rehab_plans p on p.card_id=c.id
    ), periods as (
      select 'weeks' as span, today-27+i*7 as first_day,today-21+i*7 as last_day
      from generate_series(0,3) i
      union all
      select 'months',(month_start-i*interval '1 month')::date,
        least(today,(month_start+(1-i)*interval '1 month')::date-1)
      from generate_series(0,5) i
    ), totals as (
      select span,first_day,last_day,
        count(*) filter(where published between first_day and last_day) as opened,
        count(*) filter(where state='closed' and closed between first_day and last_day) as finished
      from periods left join plans on published is not null
        and (published between first_day and last_day or closed between first_day and last_day)
      group by span,first_day,last_day
    ), sessions as (
      select f.sent, f.history->-1->'data'->'items' as items
      from plans p cross join lateral rehab_private.calendar(p.id,today) k
      left join rehab_private.feedback f on f.plan=p.id and f.day=k.d
      where p.published is not null and k.d between today-27 and today and not coalesce(f.interrupted,false)
    )
    select jsonb_build_object(
      'today',today,
      'patients',(select count(*) from cards),
      'archived',(select count(*) from cards where archived),
      'therapists',(select count(*) from public.practice_memberships where practice_id=studio
        and role='therapist' and not suspended),
      'active',count(*) filter(where state='open' and published is not null and not archived),
      'paused',count(*) filter(where state='paused' and published is not null),
      'closed',count(*) filter(where state='closed' and published is not null),
      'weeks',(select jsonb_agg(to_jsonb(t)-'span' order by first_day) from totals t where span='weeks'),
      'months',(select jsonb_agg(to_jsonb(t)-'span' order by first_day) from totals t where span='months'),
      'sessions',(select jsonb_build_object(
        'scheduled',count(*),'reported',count(sent),
        'complete',count(*) filter(where sent is not null and jsonb_array_length(items)>0
          and not exists(select from jsonb_array_elements(items) i where i->>'status' is distinct from 'Completo'))
      ) from sessions)
    ) from plans
  );
end $$;
create function public.clinic_dashboard(studio uuid)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.clinic_dashboard($1)
$$;
revoke all on function public.clinic_dashboard,rehab_private.clinic_dashboard from public,anon;
grant execute on function public.clinic_dashboard,rehab_private.clinic_dashboard to authenticated;
$baseline$;
end $clinics$;
