-- Input from reset-demo.mjs only. All writes are in its single transaction.
\set ON_ERROR_STOP on
do $$
begin
  if (select count(*) from pg_temp.roster)<>39 or
    exists(select from public.practices where slug not in ('aurora','bosco')) or
    exists(select from auth.users where email is null or email not like '%@auth.example.test') or
    exists(select from public.patient_cards where email not like '%@example.test')
    then raise exception 'Unexpected data in demo'; end if;
  set local client_min_messages=warning;
  truncate public.practices,auth.users cascade;
end $$;
insert into public.practices(slug,name) values ('aurora','Clinica Aurora'),('bosco','Clinica Bosco');
create temp view people as
  select r.*,p.id studio,uid::text||'@auth.example.test' alias,login||'@example.test' email,
    initcap(login)||' Demo '||initcap(slug) display_name
  from roster r join public.practices p using(slug);
insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,recovery_token,
  email_change,email_change_token_new,email_change_token_current,phone_change,phone_change_token,reauthentication_token)
select '00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated',alias,
  extensions.crypt(password,extensions.gen_salt('bf',10)),now(),
  '{"provider":"email","providers":["email"]}',jsonb_build_object('full_name',display_name,'email_verified',true),
  now(),now(),'','','','','','','','' from people;
insert into auth.identities(provider_id,user_id,identity_data,provider,created_at,updated_at)
select uid::text,uid,jsonb_build_object('sub',uid,'email',alias,'email_verified',true),'email',now(),now() from people;
insert into public.clinic_accounts(practice_id,email,alias,user_id) select studio,email,alias,uid from people;
insert into public.practice_memberships(practice_id,user_id,role,is_admin)
  select studio,uid,role,role='admin' from people;
insert into public.care_assignments(practice_id,therapist_id,patient_id)
  select p.studio,t.uid,p.uid from people p join people t on t.studio=p.studio and t.login=p.owner
  where p.role='patient';
update public.patient_cards c set full_name=p.display_name from people p where c.patient_id=p.uid;
insert into public.exercises(practice_id,therapist_id,name,instructions)
  select studio,uid,'Esercizio demo','Contenuto fittizio per la dimostrazione' from people where role='therapist';
do $$
declare
  r record;
  plan uuid;
  v uuid;
  day date;
begin
  for r in select c.*,p.state,t.display_name author,e.id exercise,e.name,e.instructions
    from public.patient_cards c join people p on p.uid=c.patient_id
    join people t on t.uid=c.therapist_id join public.exercises e on e.therapist_id=t.uid
    where p.state in ('open','closed') loop
    day:=(now() at time zone 'Europe/Rome')::date-case when r.state='closed' then 14 else 0 end;
    insert into public.clinical_assessments(card_id,summary) values(r.id,'Valutazione dimostrativa');
    insert into rehab_private.rehab_plans(card_id,state) values(r.id,r.state) returning id into plan;
    insert into rehab_private.plan_versions(plan_id,version,published_at,author,objective,phase,restrictions,starts,weeks)
      values(plan,1,day,r.author,'Percorso dimostrativo','Demo','',day,1) returning id into v;
    insert into rehab_private.plan_exercises values(v,1,jsonb_build_object('id',r.exercise,'name',r.name,
      'instructions',r.instructions,'sets',1,'reps',2,'rest',0,'seconds',0));
    insert into rehab_private.plan_sessions values(v,day);
    insert into rehab_private.session_exercises values(v,day,1);
    insert into rehab_private.plan_events(plan_id,version,actor,author,action,occurred_at)
      select plan,1,r.therapist_id,r.author,a,day from unnest(array['create','approve','publish']) a;
    if r.state='closed' then
      insert into rehab_private.plan_events(plan_id,version,actor,author,action,occurred_at)
        values(plan,1,r.therapist_id,r.author,'close',day+7);
      update public.patient_cards set archived=true where id=r.id;
    end if;
  end loop;
  if (select count(*) from auth.users)<>39 or (select count(*) from public.patient_cards)<>30
    or (select count(*) from rehab_private.rehab_plans where state='open')<>15
    or (select count(*) from public.patient_cards where archived)<>5
    or (select count(*) from rehab_private.plan_versions where published_at is not null)<>20
    or (select count(*) from public.patient_cards c where not c.archived
      and not exists(select from public.clinical_assessments where card_id=c.id)
      and not exists(select from rehab_private.rehab_plans where card_id=c.id))<>10
    then raise exception 'Incomplete demo'; end if;
end $$;
