-- Run after test-permissions.mjs on rehab-demo. Each direction starts clean.
begin;
create temp table actors as
  select a.practice_id studio, split_part(a.email,'@',1) login, a.user_id uid,
    jsonb_build_object('sub',a.user_id,'session_id',
      (select id from auth.sessions s where s.user_id=a.user_id order by created_at desc limit 1))::text claims
  from public.clinic_accounts a;
create temp table fixtures as
  select c.practice_id studio,c.id card,c.office_version version,c.therapist_id therapist,
    p.id plan,p.revision, (select uid from actors where studio=c.practice_id and login='fisio2') incoming
  from public.patient_cards c join rehab_private.rehab_plans p on p.card_id=c.id
  where c.email='paziente1@example.test' and p.state='open';
grant select on actors,fixtures to authenticated;
create function pg_temp.actor(sid uuid,who text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',(select claims from actors where studio=sid and login=who),true);
  if not rehab_private.live_session() then raise exception 'Missing session %',who; end if;
end $$;
create function pg_temp.blocked(f fixtures) returns void language plpgsql as $$
begin
  if exists(select from public.patient_cards where id=f.card)
    or exists(select from public.clinical_assessments where card_id=f.card)
    then raise exception 'Unexpected clinical rows'; end if;
  begin
    perform public.write_plan(f.studio,f.card,f.revision,'pause',null,false);
    raise exception 'Unexpected pause';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.clinical_assessments(card_id,summary) values(f.card,'Prova S8-11');
    raise exception 'Unexpected assessment';
  exception when insufficient_privilege then null; end;
end $$;
set local role authenticated;
do $$
declare
  f fixtures;
  other fixtures;
  who text;
  history jsonb;
  baseline jsonb;
  move jsonb;
  step int;
begin
  if (select count(*) from fixtures)<>2 then raise exception 'Expected clean S8-10 fixtures'; end if;
  for f in select * from fixtures loop
    select * into strict other from fixtures where studio<>f.studio;
    begin
      perform pg_temp.actor(other.studio,'fisio1');
      baseline:=public.read_plans(other.studio,other.card);
      if baseline#>>'{0,id}' is distinct from other.plan::text then raise exception 'Foreign baseline'; end if;
      foreach who in array array['admin','segreteria','fisio1','fisio2','paziente1'] loop
        perform pg_temp.actor(f.studio,who);
        perform pg_temp.blocked(other);
        if who<>'fisio1' then perform pg_temp.blocked(f); end if;
      end loop;
      perform pg_temp.actor(f.studio,'admin');
      begin
        perform public.access_console(f.studio,'suspend',jsonb_build_object('member',other.therapist));
        raise exception 'Foreign suspension';
      exception when insufficient_privilege then null; end;
      perform pg_temp.actor(f.studio,'segreteria');
      move:=jsonb_build_object('id',f.card,'version',f.version,'therapist',f.incoming);
      if public.reception(f.studio,'assign',move||jsonb_build_object('therapist',other.therapist))->>'error'
        is distinct from 'therapist' then raise exception 'Foreign therapist'; end if;
      if public.reception(f.studio,'assign',move||jsonb_build_object('id',other.card,'version',other.version))->>'error'
        is distinct from 'stale' then raise exception 'Foreign card'; end if;
      perform pg_temp.actor(f.studio,'fisio1');
      history:=public.read_plans(f.studio,f.card);
      if history#>>'{0,id}' is distinct from f.plan::text then raise exception 'Missing published plan'; end if;
      -- 1: transfer, 2: suspend recipient, 3: return to first professional.
      for step in 1..3 loop
        if step=2 then
          perform pg_temp.actor(f.studio,'admin');
          if public.access_console(f.studio,'suspend',jsonb_build_object('member',f.incoming)) ? 'error'
            then raise exception 'Suspension failed'; end if;
          history:=public.clinic_review(f.studio,f.card)->'plans';
          if history#>>'{0,state}' is distinct from 'paused' then raise exception 'Plan not paused'; end if;
          perform set_config('request.jwt.claims',(select claims from actors where uid=f.incoming),true);
          if rehab_private.live_session() then raise exception 'Session survived suspension'; end if;
          perform pg_temp.blocked(f);
        else
          perform pg_temp.actor(f.studio,'segreteria');
          move:=public.reception(f.studio,'assign',move);
          if move->>'id' is distinct from f.card::text then raise exception 'Transfer failed %',move; end if;
          move:=move||jsonb_build_object('therapist',f.therapist);
          if step=1 then
            perform pg_temp.actor(f.studio,'fisio1');
            perform pg_temp.blocked(f);
          end if;
          perform pg_temp.actor(f.studio,case when step=1 then 'fisio2' else 'fisio1' end);
          if public.read_plans(f.studio,f.card) is distinct from history then raise exception 'History changed'; end if;
        end if;
        perform pg_temp.actor(other.studio,'fisio1');
        perform pg_temp.blocked(f);
        if public.read_plans(other.studio,other.card) is distinct from baseline then raise exception 'Other clinic changed'; end if;
      end loop;
      raise sqlstate 'P8011';
    exception when sqlstate 'P8011' then null; -- undo this direction
    end;
  end loop;
end $$;
rollback;
