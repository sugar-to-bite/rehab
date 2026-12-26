-- Real sessions, simulated clinical content, no persistent changes.
begin;
create temp table actors as
  select a.practice_id studio, a.user_id, split_part(a.email,'@',1) account,
    jsonb_build_object('sub',a.user_id,'session_id',
      (select s.id from auth.sessions s where s.user_id=a.user_id order by s.created_at desc limit 1))::text claims
  from public.clinic_accounts a join public.practices p on p.id=a.practice_id
  where p.slug='aurora' and a.user_id is not null;
grant select on actors to authenticated;
create function pg_temp.use_actor(who text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',(select claims from actors where account=who),true);
  if not rehab_private.live_session() then raise exception 'Missing session for %',who; end if;
end $$;
create function pg_temp.assign_to(sid uuid,cid uuid,who text) returns void language plpgsql as $$
declare item jsonb;
begin
  perform pg_temp.use_actor('segreteria');
  select value into strict item from jsonb_array_elements(public.reception(sid,'list','{}')->'cards')
    where value->>'id'=cid::text;
  if public.reception(sid,'assign',item||jsonb_build_object('therapist',
    (select user_id from actors where account=who))) ? 'error' then raise exception 'Transfer failed'; end if;
end $$;
set local role authenticated;
do $$
declare
  sid uuid := (select studio from actors where account='fisio');
  original uuid := (select user_id from actors where account='fisio');
  patient uuid := (select user_id from actors where account='paziente');
  cid uuid;
  tmp uuid;
  exercise uuid;
  rev uuid;
  vid uuid;
  pid uuid;
  today date := (now() at time zone 'Europe/Rome')::date;
  body jsonb;
  history jsonb;
  feedback jsonb;
  program jsonb;
  notice jsonb;
  next_notice jsonb;
  paused jsonb;
begin
  perform pg_temp.use_actor('segreteria');
  tmp:=(public.reception(sid,'create','{"name":"Prima assegnazione","email":"handover-trial@example.test"}')->>'id')::uuid;
  perform pg_temp.assign_to(sid,tmp,'fisio');
  perform pg_temp.use_actor('fisio');
  if public.assignment_notices(sid,tmp)#>>'{0,review}' is distinct from 'false' then raise exception 'First assignment'; end if;
  select id into strict cid from public.patient_cards where patient_id=patient and practice_id=sid;
  insert into public.clinical_assessments(card_id,summary,notes) values(cid,'Prima visita','Nota S8-07');
  insert into public.exercises(practice_id,name,instructions) values(sid,'Esercizio demo','Contenuto fittizio') returning id into exercise;
  rev:=(public.read_plans(sid,cid)#>>'{0,revision}')::uuid;
  body:=jsonb_build_object('objective','Prova di continuità','phase','Demo','restrictions','',
    'starts',today,'weeks',1,'items',jsonb_build_array(jsonb_build_object('id',exercise,
      'name','Esercizio demo','instructions','Contenuto fittizio','sets',1,'reps',2,
      'rest',0,'days',jsonb_build_array(0))));
  rev:=public.write_plan(sid,cid,rev,'publish',body,true);
  history:=public.read_plans(sid,cid);
  vid:=(history#>>'{0,versions,0,id}')::uuid;
  pid:=(history#>>'{0,id}')::uuid;
  perform pg_temp.use_actor('paziente');
  program:=public.read_plans(sid,null);
  perform public.sessions(sid,null,pid,today,vid,0,null);
  perform public.sessions(sid,null,pid,today,vid,0,jsonb_build_object('stopped',false,'after','1',
    'performed',today::text,'items','[{"status":"Completo","pain":"1","effort":"2"}]'::jsonb));
  perform pg_temp.use_actor('fisio');
  feedback:=public.sessions(sid,cid);
  if feedback#>>'{0,history,0,data,after}' is distinct from '1' then raise exception 'Feedback absent'; end if;
  perform pg_temp.assign_to(sid,cid,'fisio2');
  perform pg_temp.use_actor('fisio');
  if exists(select from public.patient_cards where id=cid)
    or exists(select from public.clinical_assessments where card_id=cid)
    or public.read_plans(sid,cid)<>'[]' or public.sessions(sid,cid)<>'[]'
    or public.assignment_notices(sid,cid)<>'[]' then raise exception 'Former access'; end if;
  begin
    perform public.write_plan(sid,cid,rev,'pause',null,false);
    raise exception 'Former write';
  exception when insufficient_privilege then null; end;
  perform pg_temp.use_actor('paziente');
  if public.read_plans(sid,null) is distinct from program or auth.uid()<>patient
    or program#>>'{0,current,id}' is distinct from vid::text then raise exception 'Patient continuity'; end if;
  perform pg_temp.use_actor('fisio2');
  notice:=public.assignment_notices(sid,cid)->0;
  if notice->>'review' is distinct from 'true' or public.read_plans(sid,cid) is distinct from history
    or public.sessions(sid,cid) is distinct from feedback
    or not exists(select from public.clinical_assessments where card_id=cid and notes='Nota S8-07')
    or exists(select from public.exercises where id=exercise) then raise exception 'Incomplete handover'; end if;
  perform pg_temp.use_actor('fisio');
  begin
    perform public.assignment_notices(sid,cid,notice->>'receipt');
    raise exception 'Foreign receipt';
  exception when insufficient_privilege then null; end;
  perform pg_temp.use_actor('fisio2');
  perform public.assignment_notices(sid,cid,notice->>'receipt');
  if public.assignment_notices(sid,cid)<>'[]' or public.read_plans(sid,cid) is distinct from history
    then raise exception 'Receipt modified plan'; end if;
  body:=history#>'{0,versions,0}';
  begin
    perform public.write_plan(sid,cid,rev,'save',jsonb_set(body,'{items,0,id}',to_jsonb(gen_random_uuid())),false);
    raise exception 'Unrelated exercise accepted';
  exception when insufficient_privilege then null; end;
  rev:=public.write_plan(sid,cid,rev,'save',jsonb_set(body,'{items,0,reps}','3'),false);
  if public.read_plans(sid,cid)#>>'{0,versions,0,items,0,reps}' is distinct from '3'
    then raise exception 'Inherited exercise edit'; end if;
  perform pg_temp.assign_to(sid,cid,'fisio');
  perform pg_temp.use_actor('fisio2');
  if public.assignment_notices(sid,cid)<>'[]' or public.read_plans(sid,cid)<>'[]'
    or public.clinic_review(sid,cid)#>>'{patient,id}' is distinct from cid::text
    then raise exception 'Explicit admin scope'; end if;
  perform pg_temp.use_actor('admin');
  if public.access_console(sid,'suspend',jsonb_build_object('member',original)) ? 'error'
    then raise exception 'Suspension'; end if;
  paused:=public.clinic_review(sid,cid)->'plans';
  if paused#>>'{0,state}' is distinct from 'paused' then raise exception 'Not paused'; end if;
  perform pg_temp.assign_to(sid,cid,'fisio2');
  perform pg_temp.use_actor('fisio2');
  next_notice:=public.assignment_notices(sid,cid)->0;
  if next_notice->>'review' is distinct from 'true' or next_notice->>'receipt'=notice->>'receipt'
    or public.read_plans(sid,cid) is distinct from paused
    or public.sessions(sid,cid) is distinct from feedback then raise exception 'Suspended transfer'; end if;
  begin
    perform public.assignment_notices(sid,cid,notice->>'receipt');
    raise exception 'Stale receipt';
  exception when insufficient_privilege then null; end;
  perform pg_temp.use_actor('paziente');
  if public.read_plans(sid,null)#>>'{0,state}' is distinct from 'paused'
    or not exists(select from public.care_assignments where patient_id=patient
      and therapist_id=(select user_id from actors where account='fisio2'))
    then raise exception 'Patient account after suspension'; end if;
end $$;
-- S8-09. Reuse the published, paused plan with feedback from the transfer.
reset role;
create temp table returning_card as
  select c.id cid,c.practice_id sid,c.patient_id patient from public.patient_cards c
    join actors a on c.patient_id=a.user_id where a.account='paziente';
grant select on returning_card to authenticated;
do $$
begin
  update public.patient_cards set archived=true where id=(select cid from returning_card);
  raise exception 'Paused plan archived';
exception when raise_exception then
  if sqlerrm<>'unfinished episode' then raise; end if;
end $$;
set local role authenticated;
select pg_temp.use_actor('fisio2');
select public.write_plan(sid,cid,(public.read_plans(sid,cid)#>>'{0,revision}')::uuid,'close',null,false)
  from returning_card;
create temp table old_history as select public.read_plans(sid,cid) plans,public.sessions(sid,cid) feedback
  from returning_card;
reset role;
update public.patient_cards set archived=true where id=(select cid from returning_card);
set local role authenticated;
do $$
declare
  r record;
  who text;
  item jsonb;
  res jsonb;
  original uuid:=(select user_id from actors where account='fisio2');
begin
  select * into strict r from returning_card;
  perform pg_temp.use_actor('segreteria');
  select value into strict item from jsonb_array_elements(public.reception(r.sid,'list','{}')->'cards')
    where value->>'id'=r.cid::text and value->>'archived'='true';
  foreach who in array array['admin','fisio2','paziente'] loop
    perform pg_temp.use_actor(who);
    begin
      perform public.reception(r.sid,'reactivate',item);
      raise exception 'Unauthorized return %',who;
    exception when insufficient_privilege then null; end;
  end loop;
  perform pg_temp.use_actor('segreteria');
  if public.reception(r.sid,'reactivate',item||jsonb_build_object('therapist',
    (select user_id from actors where account='fisio')))->>'error' is distinct from 'therapist'
    then raise exception 'Suspended therapist'; end if;
  res:=public.reception(r.sid,'reactivate',item);
  if res->>'id' is distinct from r.cid::text or
    public.reception(r.sid,'reactivate',item||res)->>'error' is distinct from 'stale'
    then raise exception 'Invalid return %',res; end if;
  perform pg_temp.use_actor('fisio2');
  if public.read_plans(r.sid,r.cid) is distinct from (select plans from old_history)
    or public.sessions(r.sid,r.cid) is distinct from (select feedback from old_history)
    or not exists(select from public.patient_cards where id=r.cid and patient_id=r.patient
      and therapist_id=original and not archived) then raise exception 'History changed'; end if;
end $$;
reset role;
do $$
begin
  if (select count(*) from rehab_private.care_episodes where card_id=(select cid from returning_card))<>2
    or exists(select from rehab_private.rehab_plans p join rehab_private.care_episodes e
      on e.id=p.episode_id where p.card_id=(select cid from returning_card) and e.archived_at is null)
    then raise exception 'Episode separation'; end if;
  begin
    insert into rehab_private.care_episodes(card_id) select cid from returning_card;
    raise exception 'Duplicate episode';
  exception when unique_violation then null; end;
end $$;
rollback;
