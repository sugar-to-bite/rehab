-- Revoking access never deletes a membership, assignment or clinical record.
alter table public.practice_memberships drop constraint practice_memberships_role_check,
 add constraint practice_memberships_role_check check(role in ('therapist','admin','patient')),
 add column is_admin boolean not null default false,
 add column suspended boolean not null default false,
 add constraint separate_roles check(not is_admin or role<>'patient');
alter table public.care_assignments add column revoked_at timestamptz;
create table rehab_private.staff_invites (
 id uuid primary key default gen_random_uuid(),
 studio uuid not null references public.practices on delete cascade,
 email text not null,
 digest bytea unique not null,
 expires timestamptz not null,
 issuer uuid not null,
 state text not null check(state in ('pending','accepted','revoked')) default 'pending'
);
create unique index pending_staff on rehab_private.staff_invites(studio,email) where state='pending';
create table rehab_private.admin_events(
 id bigint generated always as identity primary key,
 studio uuid not null references public.practices on delete cascade,
 at timestamptz not null default clock_timestamp(),
 actor uuid,
 recipient text not null,
 action text not null,
 outcome text not null
);
create index events_per_studio on rehab_private.admin_events(studio,id desc);
alter table rehab_private.staff_invites enable row level security;
alter table rehab_private.admin_events enable row level security;
revoke all on rehab_private.staff_invites,rehab_private.admin_events from public,anon,authenticated;

-- A signed JWT can outlive a session terminated by password recovery.
create function rehab_private.live_session() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from auth.sessions s where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid)
$$;
create function rehab_private.active_member(studio uuid, member uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.practice_memberships m where m.practice_id=studio and m.user_id=member and not m.suspended)
$$;
create function rehab_private.open_card(cid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.patient_cards c where c.id=cid
  and auth.uid() in (c.therapist_id,c.patient_id)
  and rehab_private.active_member(c.practice_id,c.therapist_id)
  and (c.patient_id is null or (rehab_private.active_member(c.practice_id,c.patient_id) and exists(
   select from public.care_assignments a where a.practice_id=c.practice_id and a.therapist_id=c.therapist_id
     and a.patient_id=c.patient_id and a.revoked_at is null))))
$$;
revoke all on function rehab_private.live_session,rehab_private.active_member,rehab_private.open_card from public,anon,authenticated;
grant execute on function rehab_private.live_session,rehab_private.active_member,rehab_private.open_card to authenticated;
create policy active_access on public.practice_memberships as restrictive for select to authenticated
 using (not suspended and (select rehab_private.live_session()));
create policy current_care on public.care_assignments as restrictive for select to authenticated
 using (revoked_at is null and (select rehab_private.live_session())
 and rehab_private.active_member(practice_id,therapist_id) and rehab_private.active_member(practice_id,patient_id));
create policy current_card on public.patient_cards as restrictive for select to authenticated
 using ((select rehab_private.live_session()) and rehab_private.open_card(id));
create policy current_library on public.exercises as restrictive for all to authenticated
 using ((select rehab_private.live_session()) and rehab_private.active_member(practice_id,auth.uid()))
 with check ((select rehab_private.live_session()) and rehab_private.active_member(practice_id,auth.uid()));

-- Serialize revocations against ongoing writes. An ordinary clinical call holds a shared lock.
create function rehab_private.check_access(studio uuid,card uuid default null)
returns void language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock_shared(hashtextextended(studio::text,6));
 if not rehab_private.live_session() or not rehab_private.active_member(studio,auth.uid())
   or (card is not null and not rehab_private.open_card(card)) then raise insufficient_privilege; end if;
end $$;
revoke all on function rehab_private.check_access from public,anon,authenticated;

-- Keep the existing validation and transactional behavior behind guarded entry points.
alter function rehab_private.manage_card rename to manage_card_core;
alter function rehab_private.accept_invite rename to accept_invite_core;
alter function rehab_private.write_plan rename to write_plan_core;
alter function rehab_private.read_plans rename to read_plans_core;
alter function rehab_private.sessions rename to sessions_core;
alter function rehab_private.personal_templates rename to personal_templates_core;
revoke all on function rehab_private.manage_card_core,rehab_private.accept_invite_core,rehab_private.write_plan_core,
 rehab_private.read_plans_core,rehab_private.sessions_core,rehab_private.personal_templates_core from public,anon,authenticated;

create function rehab_private.manage_card(studio uuid,operation text,card uuid,person text,address text)
returns text language plpgsql security definer set search_path='' as $$
begin
 perform rehab_private.check_access(studio,card);
 return rehab_private.manage_card_core(studio,operation,card,person,address);
end $$;
create function rehab_private.accept_invite(secret text) returns uuid language plpgsql security definer set search_path='' as $$
declare sid uuid;
begin
 select practice_id into sid from public.patient_cards where invite_hash=sha256(convert_to(secret,'UTF8'));
 if sid is null or not rehab_private.live_session() then return null; end if;
 perform pg_advisory_xact_lock_shared(hashtextextended(sid::text,6));
 if exists(select from public.practice_memberships where practice_id=sid and user_id=auth.uid() and suspended)
 or not exists(select from public.patient_cards where invite_hash=sha256(convert_to(secret,'UTF8'))
    and practice_id=sid and rehab_private.active_member(sid,therapist_id)) then return null; end if;
 return rehab_private.accept_invite_core(secret);
end $$;
create function rehab_private.write_plan(studio uuid,card uuid,expected uuid,operation text,body jsonb,approved boolean)
returns uuid language plpgsql security definer set search_path='' as $$
begin
 perform rehab_private.check_access(studio,card);
 return rehab_private.write_plan_core(studio,card,expected,operation,body,approved);
end $$;
create function rehab_private.read_plans(studio uuid,card uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform rehab_private.check_access(studio);
 return (select coalesce(jsonb_agg(r.value order by r.ord),'[]')
 from jsonb_array_elements(rehab_private.read_plans_core(studio,card)) with ordinality r(value,ord)
 join rehab_private.rehab_plans p on p.id=(r.value->>'id')::uuid where rehab_private.open_card(p.card_id));
end $$;
create function rehab_private.sessions(studio uuid,card uuid,target uuid,scheduled date,version_key uuid,expected int,answers jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform rehab_private.check_access(studio);
 if target is not null and not exists(select from rehab_private.rehab_plans p where p.id=target and rehab_private.open_card(p.card_id))
 then raise insufficient_privilege; end if;
 return (select coalesce(jsonb_agg(r.value order by r.ord),'[]')
 from jsonb_array_elements(rehab_private.sessions_core(studio,card,target,scheduled,version_key,expected,answers)) with ordinality r(value,ord)
 join rehab_private.rehab_plans p on p.id=(r.value->>'plan')::uuid where rehab_private.open_card(p.card_id));
end $$;
create function rehab_private.personal_templates(studio uuid,operation text,body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform rehab_private.check_access(studio,(body->>'card')::uuid);
 if operation='from_plan' and not exists(select from rehab_private.plan_versions v
 join rehab_private.rehab_plans p on p.id=v.plan_id where v.id=(body->>'source')::uuid and rehab_private.open_card(p.card_id))
 then raise insufficient_privilege; end if;
 return rehab_private.personal_templates_core(studio,operation,body);
end $$;
revoke all on function rehab_private.manage_card,rehab_private.accept_invite,rehab_private.write_plan,
 rehab_private.read_plans,rehab_private.sessions,rehab_private.personal_templates from public,anon,authenticated;
grant execute on function rehab_private.manage_card,rehab_private.accept_invite,rehab_private.write_plan,
 rehab_private.read_plans,rehab_private.sessions,rehab_private.personal_templates to authenticated;

-- Called only by the operator through a database connection. No self-service elevation.
create function rehab_private.provision_studio(studio_name text,first_admin uuid,existing uuid default null)
returns uuid language plpgsql security invoker set search_path='' as $$
declare sid uuid:=existing;
begin
 if not exists(select from auth.users where id=first_admin and email_confirmed_at is not null) then raise exception 'confirmed user required'; end if;
 if sid is null then insert into public.practices(name) values(btrim(studio_name)) returning id into sid; end if;
 perform pg_advisory_xact_lock(hashtextextended(sid::text,6));
 if exists(select from public.practice_memberships where practice_id=sid and is_admin) then raise exception 'already managed'; end if;
 insert into public.practice_memberships(practice_id,user_id,role,is_admin) values(sid,first_admin,'admin',true)
  on conflict(practice_id,user_id) do update set is_admin=true where not practice_memberships.suspended;
 if not found then raise exception 'inactive'; end if;
 insert into rehab_private.admin_events(studio,recipient,action,outcome) values(sid,first_admin::text,'bootstrap','ok');
 return sid;
end $$;
revoke all on function rehab_private.provision_studio from public,anon,authenticated;

create function rehab_private.pause_access(sid uuid,member uuid,only_card uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare plan record;
begin
 for plan in select p.id from rehab_private.rehab_plans p join public.patient_cards c on c.id=p.card_id
   where c.practice_id=sid and member in (c.therapist_id,c.patient_id) and (only_card is null or c.id=only_card)
     and p.state='open' and exists(select from rehab_private.plan_versions v where v.plan_id=p.id and v.published_at is not null)
   for update of p loop
   update rehab_private.rehab_plans set state='paused',revision=gen_random_uuid() where id=plan.id;
   insert into rehab_private.plan_events(plan_id,version,actor,author,action)
    select plan.id,max(version),auth.uid(),'Gestione accessi','pause' from rehab_private.plan_versions where plan_id=plan.id and published_at is not null;
 end loop;
end $$;
revoke all on function rehab_private.pause_access from public,anon,authenticated;

create function rehab_private.access_console(studio uuid,operation text,body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 member uuid:=(body->>'member')::uuid;
 cid uuid:=(body->>'card')::uuid;
 subject public.practice_memberships;
 invitation rehab_private.staff_invites;
 address text:=lower(btrim(body->>'email'));
 secret text;
 outcome text:='ok';
 recipient text;
 result jsonb:='{}';
begin
 if not rehab_private.live_session() then raise insufficient_privilege; end if;
 if operation='accept' then
   select i.studio into studio from rehab_private.staff_invites i where i.digest=sha256(convert_to(body->>'token','UTF8'));
   if studio is null then return '{"error":"invalid"}'; end if;
 end if;
 if studio is null then raise insufficient_privilege; end if;
 perform pg_advisory_xact_lock(hashtextextended(studio::text,6));
 if operation='accept' then
   select * into invitation from rehab_private.staff_invites i where i.digest=sha256(convert_to(body->>'token','UTF8')) for update;
   recipient:=invitation.email;
   if invitation.state<>'pending' or invitation.expires<=clock_timestamp()
     or not exists(select from auth.users where id=actor and lower(email)=invitation.email and email_confirmed_at is not null)
     or exists(select from public.practice_memberships where practice_id=studio and user_id=actor and (suspended or role='patient'))
   then outcome:='invalid';
   else
     insert into public.practice_memberships(practice_id,user_id,role) values(studio,actor,'therapist')
      on conflict(practice_id,user_id) do update set role='therapist';
     update rehab_private.staff_invites set state='accepted' where id=invitation.id;
     result:=jsonb_build_object('studio',studio);
   end if;
 elsif operation='terminate' then
   if not exists(select from public.patient_cards c where c.id=cid and c.practice_id=studio and c.therapist_id=actor
    and c.patient_id is not null and rehab_private.open_card(cid)) then raise insufficient_privilege; end if;
   update public.care_assignments a set revoked_at=clock_timestamp() from public.patient_cards c
     where c.id=cid and a.practice_id=studio and a.therapist_id=actor and a.patient_id=c.patient_id;
   perform rehab_private.pause_access(studio,actor,cid);
   recipient:='Scheda '||left(cid::text,8);
 else
   if not exists(select from public.practice_memberships where practice_id=studio and user_id=actor and is_admin and not suspended)
   then raise insufficient_privilege; end if;
   if operation='overview' then
     return jsonb_build_object(
      'members',(select jsonb_agg(jsonb_build_object('id',m.user_id,'email',u.email,'role',m.role,'admin',m.is_admin,
       'suspended',m.suspended,'pending',(select count(*) from public.patient_cards c join rehab_private.rehab_plans p on p.card_id=c.id
         where c.practice_id=studio and m.user_id in (c.therapist_id,c.patient_id) and p.state='paused'))
        order by u.email) from public.practice_memberships m join auth.users u on u.id=m.user_id where m.practice_id=studio),
      'invites',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'email',i.email,'expires',i.expires) order by i.expires desc)
       from rehab_private.staff_invites i where i.studio=access_console.studio and state='pending'),'[]'),
      'events',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'at',e.at,'actor',coalesce(u.email,e.actor::text,'Operatore'),
       'recipient',coalesce(r.email,e.recipient),'action',e.action,'outcome',e.outcome) order by e.id desc)
       from rehab_private.admin_events e left join auth.users u on u.id=e.actor left join auth.users r on r.id::text=e.recipient
       where e.studio=access_console.studio),'[]'));
   elsif operation in ('invite','renew','cancel','delivery_failed') then
     if operation<>'invite' then
       select * into invitation from rehab_private.staff_invites i where i.id=(body->>'invite')::uuid
         and i.studio=access_console.studio and i.state='pending' for update;
       if not found then return '{"error":"stale"}'; end if;
       address:=invitation.email;
       update rehab_private.staff_invites set state='revoked' where id=invitation.id;
     end if;
     if address is null or length(address)>254 or address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
       then raise exception 'invalid email'; end if;
     recipient:=address;
     if operation='delivery_failed' then outcome:='failed'; end if;
     if operation in ('invite','renew') then
       if exists(select from public.practice_memberships m join auth.users u on u.id=m.user_id
         where m.practice_id=studio and lower(u.email)=address and (m.role<>'admin' or m.suspended)) then outcome:='member';
       elsif exists(select from rehab_private.staff_invites i where i.studio=access_console.studio and i.email=address and state='pending')
       then outcome:='pending';
       else
         secret:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
         insert into rehab_private.staff_invites(studio,email,digest,expires,issuer)
          values(studio,address,sha256(convert_to(secret,'UTF8')),clock_timestamp()+interval '48 hours',actor)
          returning * into invitation;
         result:=jsonb_build_object('token',secret,'email',address,'id',invitation.id);
       end if;
     end if;
   elsif operation in ('grant','demote','suspend','reactivate') then
     select * into subject from public.practice_memberships where practice_id=studio and user_id=member for update;
     if not found then raise insufficient_privilege; end if;
     recipient:=member::text;
     if operation in ('suspend','demote') and subject.is_admin and not exists(
       select from public.practice_memberships where practice_id=studio and user_id<>member and is_admin and not suspended)
       then outcome:='last_admin';
     elsif (subject.suspended and operation<>'reactivate') or (not subject.suspended and operation='reactivate')
       or (operation='grant' and (subject.role='patient' or subject.is_admin))
       or (operation='demote' and (not subject.is_admin or subject.role='admin')) then outcome:='invalid';
     else
       if operation='suspend' then
         perform rehab_private.pause_access(studio,member,null);
         update public.patient_cards set invite_hash=null,expires_at=null where practice_id=studio and therapist_id=member;
       end if;
       if operation in ('suspend','demote') then
         update rehab_private.staff_invites i set state='revoked' where i.studio=access_console.studio and issuer=member and state='pending';
       end if;
       update public.practice_memberships set
         suspended=case when operation='suspend' then true when operation='reactivate' then false else suspended end,
         is_admin=case when operation='grant' then true when operation='demote' then false else is_admin end
         where practice_id=studio and user_id=member;
     end if;
   else raise exception 'invalid operation'; end if;
 end if;
 insert into rehab_private.admin_events(studio,actor,recipient,action,outcome) values(studio,actor,recipient,operation,outcome);
 if outcome<>'ok' then return jsonb_build_object('error',outcome); end if;
 return result;
end $$;

create function public.access_console(studio uuid,operation text,body jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select rehab_private.access_console($1,$2,$3)
$$;
create function rehab_private.staff_registration(secret text,address text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from rehab_private.staff_invites where state='pending' and expires>now()
   and email=lower(btrim(address)) and digest=sha256(convert_to(secret,'UTF8')))
$$;
create function public.staff_registration(secret text,address text) returns boolean language sql stable security invoker set search_path='' as $$
 select rehab_private.staff_registration($1,$2)
$$;
revoke all on function rehab_private.access_console,public.access_console,rehab_private.staff_registration,public.staff_registration
 from public,anon,authenticated;
grant execute on function rehab_private.access_console,public.access_console to authenticated;
grant execute on function rehab_private.staff_registration,public.staff_registration to authenticated,anon;
notify pgrst,'reload schema';
