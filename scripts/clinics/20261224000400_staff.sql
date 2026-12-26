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
