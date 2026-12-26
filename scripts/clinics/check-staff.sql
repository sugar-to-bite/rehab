-- Local-only, run after the staff and role browser tests. No changes survive.
begin;
create temp table staff_fixture as
  select c.practice_id studio,c.therapist_id member,c.id card,c.patient_id,
    p.id plan,v.id version,v.objective,
    (select count(*) from rehab_private.plan_events e where e.plan_id=p.id) events
  from public.patient_cards c join public.practices s on s.id=c.practice_id
  join rehab_private.rehab_plans p on p.card_id=c.id
  join rehab_private.plan_versions v on v.plan_id=p.id and v.version=1
  where s.slug='aurora' and c.email='paziente2@example.test' and p.state='open';
update rehab_private.plan_versions set published_at=now() where id in (select version from staff_fixture);
create temp table staff_sessions as
  select a.email,jsonb_build_object('sub',a.user_id,'session_id',
    (select id from auth.sessions s where s.user_id=a.user_id order by created_at desc limit 1))::text claims
  from public.clinic_accounts a join staff_fixture f on f.studio=a.practice_id;
grant select on staff_fixture,staff_sessions to authenticated;
-- Simulate an earlier send without waiting a minute or sending any email.
select set_config('request.jwt.claims',claims,true) is not null from staff_sessions where email='admin@example.test';
select public.access_console(studio,'invite','{"role":"therapist","email":"renew-check@example.test"}') ? 'id'
  from staff_fixture;
update rehab_private.staff_invites set issued_at=clock_timestamp()-interval '61 seconds'
  where email='renew-check@example.test' and studio in (select studio from staff_fixture);
do $$
declare
  sid uuid := (select studio from staff_fixture);
  first_id uuid := (select id from rehab_private.staff_invites where studio=sid and state='pending' and email='renew-check@example.test');
  previous text := (select alias from public.clinic_accounts where practice_id=sid and email='renew-check@example.test');
  renewed jsonb;
begin
  renewed:=public.access_console(sid,'renew',jsonb_build_object('invite',first_id));
  if renewed->>'alias' is null or renewed->>'alias'=previous or exists(
    select from rehab_private.staff_invites where id=first_id and state='pending'
  ) then raise exception 'Renewal failed'; end if;
  perform public.access_console(sid,'cancel',jsonb_build_object('invite',renewed->>'id'));
  if exists(select from rehab_private.staff_invites where studio=sid and email='renew-check@example.test'
    and state='pending') then raise exception 'Cancellation failed'; end if;
end $$;
set local role authenticated;
do $$
declare
  fixture staff_fixture;
  director text := (select claims from staff_sessions where email='admin@example.test');
  clinician text := (select claims from staff_sessions where email='fisio2@example.test');
  invitation jsonb;
  target jsonb;
begin
  select * into strict fixture from staff_fixture;
  target:=jsonb_build_object('member',fixture.member);
  perform set_config('request.jwt.claims',clinician,true);
  if not exists(select from public.patient_cards where id=fixture.card) then raise exception 'Missing assignment'; end if;
  invitation:=public.access_console(fixture.studio,'invite','{"role":"secretary","email":"pending-check@example.test"}');
  if invitation->>'id' is null then raise exception 'Invite failed'; end if;
  begin
    perform public.access_console(fixture.studio,'renew',jsonb_build_object('invite',invitation->>'id'));
    raise exception 'Cooldown ignored';
  exception when sqlstate 'P0060' then null; end;
  perform set_config('request.jwt.claims',director,true);
  if public.access_console(fixture.studio,'suspend',target) ? 'error' then raise exception 'Suspension failed'; end if;
  if public.access_console(fixture.studio,'suspend',jsonb_build_object('member',auth.uid()))->>'error'
    is distinct from 'last_admin' then raise exception 'Last admin unprotected'; end if;
  if exists(select from jsonb_array_elements(public.access_console(fixture.studio,'overview','{}')->'invites') i
    where i->>'id'=invitation->>'id') then raise exception 'Pending invitation not revoked'; end if;
  perform set_config('request.jwt.claims',clinician,true);
  if exists(select from public.patient_cards where id=fixture.card) then raise exception 'Card visible'; end if;
  begin
    perform public.clinic_review(fixture.studio,fixture.card);
    raise exception 'Admin access survived suspension';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.clinical_assessments(card_id,summary) values(fixture.card,'Denied');
    raise exception 'Write survived suspension';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claims',director,true);
  if public.access_console(fixture.studio,'reactivate',target) ? 'error' then raise exception 'Reactivation failed'; end if;
  perform set_config('request.jwt.claims',clinician,true);
  if rehab_private.live_session() then raise exception 'Old session revived'; end if;
end $$;
reset role;
do $$
begin
  if not exists (
    select from staff_fixture f join public.patient_cards c on c.id=f.card
    join public.care_assignments a on a.practice_id=c.practice_id
      and a.therapist_id=c.therapist_id and a.patient_id=c.patient_id
    join rehab_private.rehab_plans p on p.id=f.plan and p.card_id=c.id
    join rehab_private.plan_versions v on v.id=f.version and v.plan_id=p.id
    where c.therapist_id=f.member and c.patient_id=f.patient_id and a.revoked_at is null
      and p.state='paused' and v.objective=f.objective
      and (select count(*) from rehab_private.plan_events where plan_id=f.plan)=f.events+1
      and exists(select from rehab_private.plan_events where plan_id=f.plan and action='pause')
  ) then raise exception 'Plan or history changed unexpectedly'; end if;
end $$;
rollback;
