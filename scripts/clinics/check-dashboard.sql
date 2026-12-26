-- Demo after browser logins. All synthetic events are rolled back.
begin;
create temp table demo_admins as
  select p.slug,p.id studio,a.user_id uid,
    jsonb_build_object('sub',a.user_id,'session_id',
      (select id from auth.sessions s where s.user_id=a.user_id order by created_at desc limit 1))::text claims
  from public.practices p join public.clinic_accounts a on a.practice_id=p.id
  where a.email='admin@example.test';
grant select on demo_admins to authenticated;

create function pg_temp.summary(which text) returns jsonb language plpgsql as $$
declare a demo_admins;
begin
  select * into strict a from demo_admins where slug=which;
  perform set_config('request.jwt.claims',a.claims,true);
  return public.clinic_dashboard(a.studio);
end $$;
set local role authenticated;
do $$
begin
  if not (pg_temp.summary('aurora') @> '{"patients":15,"archived":2,"therapists":3,"active":8,"closed":2,"paused":0}'
    and pg_temp.summary('bosco') @> '{"patients":15,"archived":3,"therapists":2,"active":7,"closed":3,"paused":0}')
    then raise exception 'Unexpected S8-10 totals'; end if;
end $$;
create temp table baseline as select pg_temp.summary('aurora') a,pg_temp.summary('bosco') b;
reset role;

-- One new published plan with a second publication, one unpublished draft,
-- and a corrected feedback on a session just inside the rolling window.
create temp table trial as
  select c.id card,gen_random_uuid() pid,gen_random_uuid() vid,
    (now() at time zone 'Europe/Rome')::date-27 as d
  from public.patient_cards c join demo_admins a on a.studio=c.practice_id
  where a.slug='aurora' and c.email='paziente15@example.test';
insert into rehab_private.rehab_plans(card_id,id) select card,pid from trial;
insert into rehab_private.rehab_plans(card_id)
  select c.id from public.patient_cards c join demo_admins a on a.studio=c.practice_id
  where a.slug='aurora' and c.email='paziente14@example.test';
insert into rehab_private.plan_versions(id,plan_id,version,published_at,author,objective,phase,restrictions,starts,weeks)
  select case when n=2 then vid else gen_random_uuid() end,pid,n,
    (d::timestamp at time zone 'Europe/Rome')+n*interval '1 minute','Demo','Prova','Demo','',d,1
  from trial cross join generate_series(1,2) n;
insert into rehab_private.plan_sessions select vid,d from trial;
insert into rehab_private.feedback(plan,day,vid,sent,history)
  select pid,d,vid,now(),'[{"data":{"items":[{"status":"Parziale"}]}},{"data":{"items":[{"status":"Completo"}]}}]'::jsonb from trial;
set local role authenticated;
do $$
declare x jsonb:=pg_temp.summary('aurora'); y jsonb:=(select a from baseline);
begin
  if (x->>'active')::int<>9 or (x#>>'{weeks,0,opened}')::int<>(y#>>'{weeks,0,opened}')::int+1
    or (select sum((v->>'opened')::int) from jsonb_array_elements(x->'months') v)
       <> (select sum((v->>'opened')::int) from jsonb_array_elements(y->'months') v)+1
    or (x#>>'{sessions,reported}')::int<>(y#>>'{sessions,reported}')::int+1
    or (x#>>'{sessions,complete}')::int<>(y#>>'{sessions,complete}')::int+1
    or pg_temp.summary('bosco') is distinct from (select b from baseline)
    then raise exception 'Revision, feedback or scope mismatch'; end if;
end $$;
reset role;
update rehab_private.rehab_plans set state='paused' where id=(select pid from trial);
set local role authenticated;
do $$
begin
  if not pg_temp.summary('aurora') @> '{"active":8,"paused":1}' then raise exception 'Pause'; end if;
end $$;
reset role;
update rehab_private.rehab_plans set state='closed' where id=(select pid from trial);
insert into rehab_private.plan_events(plan_id,actor,author,action)
  select pid,uid,'Demo','close' from trial cross join demo_admins where slug='aurora';
set local role authenticated;
do $$
declare x jsonb:=pg_temp.summary('aurora');
begin
  if not x @> '{"active":8,"paused":0,"closed":3}' or
    (x#>>'{weeks,3,finished}')::int<>(select (a#>>'{weeks,3,finished}')::int+1 from baseline)
    then raise exception 'Closure'; end if;
end $$;
rollback;
