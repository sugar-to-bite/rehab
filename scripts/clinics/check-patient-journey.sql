-- Run after test-patient-home.mjs on the local demo. No persistent changes.
begin;
do $$
declare
  sid uuid;
  actor uuid;
  pid uuid;
  vid uuid;
  scheduled date;
  result jsonb;
begin
  select p.id,a.user_id,r.id,v.id,s.session_date
    into strict sid,actor,pid,vid,scheduled
    from public.practices p join public.clinic_accounts a on a.practice_id=p.id
    join public.patient_cards c on c.practice_id=p.id and c.patient_id=a.user_id
    join rehab_private.rehab_plans r on r.card_id=c.id
    join rehab_private.plan_versions v on v.plan_id=r.id and v.published_at is not null
    join rehab_private.plan_sessions s on s.version_id=v.id
    where p.slug='aurora' and a.email='paziente1@example.test' and v.version=2
    order by s.session_date limit 1;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'session_id',
    (select id from auth.sessions where user_id=actor order by created_at desc limit 1))::text,true);
  insert into rehab_private.plan_versions(plan_id,version,author,objective,phase,restrictions,starts,weeks)
    values(pid,3,'Demo','Bozza riservata','','',scheduled,1);
  insert into rehab_private.feedback(plan,day,vid,sent,history)
    values(pid,scheduled,vid,now(),
      '[{"data":{"after":"9"}},{"data":{"after":"0","notes":"Privato","items":[{"status":"Completo","effort":"3"}]}}]')
    on conflict(plan,day) do update set sent=excluded.sent,history=excluded.history;
  set local role authenticated;
  result:=public.patient_journey(sid);
  if jsonb_array_length(result)<>2 or result#>>'{0,id}' is distinct from vid::text
    or result#>'{0,reports,-1}' is distinct from jsonb_build_object(
      'day',scheduled,'after','0','effort',array['3'])
    or result::text like '%Privato%' or result::text like '%Bozza riservata%'
    then raise exception 'Unexpected patient history'; end if;
end $$;
rollback;
