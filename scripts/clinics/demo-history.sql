-- Only the original S8 demo placeholders. Refuse edited cards and preserve their IDs.
set local time zone 'Europe/Rome';
do $$
declare
  today date := (now() at time zone 'Europe/Rome')::date;
  first_day date := (date_trunc('month',today::timestamp)-interval '3 months')::date;
  return_day date := (first_day+interval '1 month')::date+13;
  restart date := (first_day+interval '2 months')::date+6;
  r record;
  old_plan uuid;
  old_episode uuid;
  old_version uuid;
  d date;
  n int;
  total int := 0;
  sample jsonb;
begin
  for r in
    select c.id card,c.practice_id studio,c.therapist_id therapist,c.email,
      c.email='paziente1@example.test' alex,p.id plan,v.id vid,v.author,v.starts,
      sec.user_id secretary,first.user_id original,practice.slug
    from public.patient_cards c
    join public.practices practice on practice.id=c.practice_id
    join public.clinic_accounts sec on sec.practice_id=c.practice_id and sec.email='segreteria@example.test'
    join public.clinic_accounts first on first.practice_id=c.practice_id and first.email='fisio1@example.test'
    join public.clinic_accounts owner on owner.user_id=c.therapist_id
    join rehab_private.rehab_plans p on p.card_id=c.id
    join rehab_private.plan_versions v on v.plan_id=p.id
    where practice.slug in ('aurora','bosco') and not c.archived
      and c.email in ('paziente1@example.test','paziente2@example.test')
      and owner.email=replace(c.email,'paziente','fisio')
      and c.full_name=initcap(split_part(c.email,'@',1))||' Demo '||initcap(practice.slug)
      and p.state='open' and v.version=1 and v.objective='Percorso dimostrativo'
      and v.published_at is not null and v.starts between restart and today
      and (select count(*) from rehab_private.plan_sessions where version_id=v.id)=1
      and (select count(*) from public.clinical_assessments where card_id=c.id)=1
      and (select count(*) from rehab_private.plan_versions where plan_id=p.id)=1
      and (select count(*) from rehab_private.rehab_plans where card_id=c.id)=1
      and not exists(select from rehab_private.feedback where plan=p.id)
      and not exists(select from rehab_private.office_events where card=c.id)
    for update of c,p,v
  loop
    total:=total+1;
    update public.patient_cards set full_name=case when r.alex then 'Alex Riva' else 'Giulia Serra' end
      where id=r.card;
    update rehab_private.care_episodes set opened_at=case when r.alex then first_day else restart end
      where card_id=r.card and archived_at is null;
    update rehab_private.rehab_plans set created_at=case when r.alex then first_day else restart end where id=r.plan;
    update public.clinical_assessments set recorded_at=case when r.alex then first_day else restart end
      where card_id=r.card and summary='Valutazione dimostrativa';
    update rehab_private.plan_versions set starts=restart,weeks=10,published_at=restart,
      version=case when r.alex then 2 else 1 end,origin='protocol',
      objective=case when r.alex then 'Ginocchio · continuità del movimento' else 'Spalla · ripresa delle attività' end,
      phase=case when r.alex then 'Consolidamento' else 'Nuovo percorso' end where id=r.vid;
    update rehab_private.plan_events set occurred_at=restart,version=case when r.alex then 2 else 1 end,
      action=case when r.alex and action='create' then 'revise' else action end where plan_id=r.plan;
    if r.alex then
      old_plan:=r.plan;
    else
      insert into rehab_private.care_episodes(card_id,opened_at,archived_at)
        values(r.card,first_day,first_day+21) returning id into old_episode;
      insert into rehab_private.rehab_plans(card_id,state,created_at)
        values(r.card,'closed',first_day) returning id into old_plan;
      -- The insert trigger links new plans to the current episode. This is a historical import.
      update rehab_private.rehab_plans set episode_id=old_episode where id=old_plan;
      insert into rehab_private.office_events(studio,card,actor,operation,at,previous_therapist,next_therapist)
        values(r.studio,r.card,r.secretary,'return',return_day,r.original,null),
              (r.studio,r.card,r.secretary,'reactivate',restart,r.original,r.therapist),
              (r.studio,r.card,r.secretary,'assign',restart,r.original,r.therapist);
    end if;
    insert into rehab_private.plan_versions(plan_id,version,origin,published_at,author,objective,phase,restrictions,starts,weeks)
      values(old_plan,1,'protocol',first_day,'Fisio1 Demo '||initcap(r.slug),'Ginocchio · mobilità',
        'Prima fase','',first_day,case when r.alex then 10 else 3 end) returning id into old_version;
    insert into rehab_private.plan_events(plan_id,version,actor,author,action,occurred_at)
      select old_plan,1,r.original,'Fisio1 Demo '||initcap(r.slug),a,first_day
      from unnest(array['create','approve','publish']) a;
    if not r.alex then
      insert into rehab_private.plan_events(plan_id,version,actor,author,action,occurred_at)
        values(old_plan,1,r.original,'Fisio1 Demo '||initcap(r.slug),'close',first_day+21);
    end if;
    insert into rehab_private.plan_exercises
      select old_version,1,jsonb_build_object('id',id,'name',name,'instructions',instructions,
        'sets',1,'reps',2,'rest',0,'seconds',0) from public.exercises
      where practice_id=r.studio and therapist_id=r.original and name='Esercizio demo' order by id limit 1;
    for d in
      select first_day+i from generate_series(0,case when r.alex then restart-first_day-1 else 20 end,4) i
      union select today+i from generate_series(-60,9,3) i where today+i>=restart
      union select r.starts
    loop
      insert into rehab_private.plan_sessions values(case when d<restart then old_version else r.vid end,d)
        on conflict do nothing;
      insert into rehab_private.session_exercises values(case when d<restart then old_version else r.vid end,d,1)
        on conflict do nothing;
      n:=d-first_day;
      if d>=today or n%11=0 or today-d<=2 then continue; end if;
      sample:=case when n%7=0 then '{"status":"Saltato","reason":"Mancanza di tempo"}'::jsonb
        else jsonb_build_object('status',case when n%5=0 then 'Parziale' else 'Completo' end,
          'sets','1','reps',case when n%5=0 then '1' else '2' end,
          'pain',(4-n/35)::text,'effort',(2+n%3)::text,'reason','Stanchezza') end;
      insert into rehab_private.feedback(plan,day,vid,sent,history)
        select case when d<restart then old_plan else r.plan end,d,case when d<restart then old_version else r.vid end,
          d+time '12:00',jsonb_build_array(jsonb_build_object('at',d+time '12:00','data',
            jsonb_build_object('items',jsonb_build_array(sample),'stopped',false) ||
            case when n%7=0 then '{}'::jsonb else jsonb_build_object('after',(4-n/35)::text,'performed',d) end));
    end loop;
  end loop;
  if total<>4 then raise exception 'Expected four untouched S8 demo cards, found %',total; end if;
end $$;
