begin;
create temp table registry_actors as
  select a.practice_id studio,a.user_id,a.email,
    jsonb_build_object('sub',a.user_id,'session_id',
      (select s.id from auth.sessions s where s.user_id=a.user_id order by s.created_at desc limit 1))::text claims
  from public.clinic_accounts a join public.practices p on p.id=a.practice_id
  where p.slug='aurora' and a.email in ('fisio@example.test','segreteria@example.test');
grant select on registry_actors to authenticated;
insert into public.patient_cards(practice_id,full_name,email)
  select id,'Prova Bosco','registry-case@example.test' from public.practices where slug='bosco';
set local role authenticated;
do $$
declare
  reception registry_actors;
  therapist registry_actors;
  sid uuid;
  item jsonb;
  created jsonb;
  edited jsonb;
  pending jsonb;
  cid uuid;
begin
  select * into strict reception from registry_actors where email='segreteria@example.test';
  select * into strict therapist from registry_actors where email='fisio@example.test';
  sid:=reception.studio;
  perform set_config('request.jwt.claims',reception.claims,true);
  if exists(select from jsonb_array_elements(public.reception(sid,'list','{}')->'cards')
    where value->>'email'='registry-case@example.test') then raise exception 'Foreign card'; end if;
  created:=public.reception(sid,'create','{"name":"  Prova    Aurora ","email":" REGISTRY-CASE@EXAMPLE.TEST "}');
  cid:=(created->>'id')::uuid;
  select value into strict item from jsonb_array_elements(public.reception(sid,'list','{}')->'cards')
    where value->>'id'=cid::text;
  if item->>'name'<>'Prova Aurora' or item->>'email'<>'registry-case@example.test'
    then raise exception 'Normalization failed'; end if;
  begin
    perform public.reception(sid,'create','{"name":"Altro","email":"Registry-Case@example.test"}');
    raise exception 'Duplicate accepted';
  exception when unique_violation then null; end;
  begin
    perform public.reception(sid,'edit',item||'{"email":"bad..email@example.test"}'::jsonb);
    raise exception 'Bad email accepted';
  exception when check_violation then null; end;
  edited:=public.reception(sid,'edit',item||'{"name":"Nome corretto"}'::jsonb);
  if edited->>'id' is distinct from cid::text then raise exception 'Card changed'; end if;
  if public.reception(sid,'edit',item)->>'error' is distinct from 'stale'
    then raise exception 'Stale edit accepted'; end if;
  perform set_config('request.jwt.claims',therapist.claims,true);
  if exists(select from public.patient_cards where id=cid) or rehab_private.open_card(cid)
    then raise exception 'Unassigned card visible'; end if;
  begin
    perform public.reception(sid,'edit',edited||item);
    raise exception 'Therapist edit accepted';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claims',reception.claims,true);
  edited:=public.reception(sid,'assign',edited||jsonb_build_object('therapist',therapist.user_id));
  pending:=public.reception(sid,'invite',edited);
  if pending->>'alias' is null then raise exception 'Missing invitation'; end if;
  if public.reception(sid,'edit',pending||'{"email":"changed@example.test","name":"Cambio"}'::jsonb)->>'error'
    is distinct from 'locked' then raise exception 'Pending email changed'; end if;
  edited:=public.reception(sid,'cancel',pending);
  edited:=public.reception(sid,'edit',edited||'{"email":"changed@example.test","name":"Cambio"}'::jsonb);
  if edited->>'id' is distinct from cid::text then raise exception 'Assigned edit failed'; end if;
  select value into strict item from jsonb_array_elements(public.reception(sid,'list','{}')->'cards')
    where value->>'email'='paziente@example.test';
  if public.reception(sid,'edit',item||'{"email":"changed@example.test"}'::jsonb)->>'error'
    is distinct from 'locked' then raise exception 'Linked email changed'; end if;
  perform set_config('request.jwt.claims',therapist.claims,true);
  if not exists(select from public.patient_cards where id=cid and full_name='Cambio' and email='changed@example.test')
    then raise exception 'Assigned card unavailable'; end if;
end $$;
rollback;
