-- Use real local sessions from the browser checks. Fixture mutations roll back.
begin;
create temp table office_users as
  select a.practice_id studio,a.user_id,split_part(a.email,'@',1) account,
    jsonb_build_object('sub',a.user_id,'session_id',
      (select s.id from auth.sessions s where s.user_id=a.user_id order by s.created_at desc limit 1))::text claims
  from public.clinic_accounts a join public.practices p on p.id=a.practice_id
  where p.slug='aurora' and a.user_id is not null;
grant select on office_users to authenticated;
set local role authenticated;
do $$
declare
  sid uuid := (select studio from office_users where account='segreteria');
  secretary text := (select claims from office_users where account='segreteria');
  director text := (select claims from office_users where account='admin');
  former uuid := (select user_id from office_users where account='fisio');
  successor uuid := (select user_id from office_users where account='fisio2');
  patient jsonb;
  pending jsonb;
  response jsonb;
  invitation jsonb;
begin
  perform set_config('request.jwt.claims',director,true);
  if public.access_console(sid,'suspend',jsonb_build_object('member',former)) ? 'error'
    then raise exception 'Suspension failed'; end if;
  perform set_config('request.jwt.claims',secretary,true);
  select value into strict patient from jsonb_array_elements(public.reception(sid,'list','{}')->'cards')
    where value->>'email'='paziente@example.test';
  if patient->>'suspended' is distinct from 'true' then raise exception 'Missing queue entry'; end if;
  response:=public.reception(sid,'assign',patient||jsonb_build_object('therapist',successor));
  if response->>'id' is distinct from patient->>'id' then raise exception 'Transfer failed'; end if;
  if public.reception(sid,'edit',patient)->>'error' is distinct from 'stale'
    then raise exception 'Old update accepted'; end if;
  if public.reception(sid,'assign',response||jsonb_build_object('therapist',former))->>'error'
    is distinct from 'therapist' then raise exception 'Suspended assignee accepted'; end if;
  pending:=public.reception(sid,'create','{"name":"Prova","email":"test-office@example.test"}');
  if public.reception(sid,'invite',pending)->>'error' is distinct from 'therapist'
    then raise exception 'Invite without assignment'; end if;
  pending:=public.reception(sid,'assign',pending||jsonb_build_object('therapist',successor));
  invitation:=public.reception(sid,'invite',pending);
  if invitation->>'alias' is null then raise exception 'No invite'; end if;
  if public.reception(sid,'renew',invitation)->>'error' is distinct from 'wait'
    then raise exception 'Missing cooldown'; end if;
  response:=public.reception(sid,'cancel',invitation);
  if response ? 'error' then raise exception 'Cancellation failed'; end if;
  begin
    perform public.write_plan(sid,(patient->>'id')::uuid,null,'save','{}',false);
    raise exception 'Plan write accepted';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.clinical_assessments(card_id,summary) values((patient->>'id')::uuid,'Denied');
    raise exception 'Assessment accepted';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claims',director,true);
  if public.clinic_review(sid,(patient->>'id')::uuid)#>>'{plans,0,versions,0,objective}'
    is distinct from 'Percorso dimostrativo aurora' then raise exception 'Plan lost'; end if;
  begin
    perform public.access_console(sid,'invite','{"email":"test-office@example.test","role":"therapist"}');
    raise exception 'Patient converted to staff';
  exception when unique_violation then null; end;
  if public.access_console(sid,'suspend',jsonb_build_object('member',
    (select user_id from office_users where account='segreteria'))) ? 'error'
    then raise exception 'Reception suspension failed'; end if;
  perform set_config('request.jwt.claims',secretary,true);
  begin
    perform public.reception(sid,'list','{}');
    raise exception 'Suspended secretary retained access';
  exception when insufficient_privilege then null; end;
end $$;
rollback;
