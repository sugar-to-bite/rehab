-- Run after test-reception-metrics.mjs on the local demo.
begin;
do $$
declare
  studio_id uuid;
  other_id uuid;
  plan uuid;
  today date := (now() at time zone 'Europe/Rome')::date;
  result jsonb;
  offset_days integer;
begin
  select id into strict studio_id from public.practices where slug='aurora';
  select id into strict other_id from public.practices where slug='bosco';
  perform set_config('request.jwt.claims',(
    select jsonb_build_object('sub',a.user_id,'session_id',s.id)::text
    from public.clinic_accounts a join auth.sessions s on s.user_id=a.user_id
    where a.practice_id=studio_id and a.email='segreteria@example.test'
    order by s.created_at desc limit 1),true);
  select p.id into strict plan from rehab_private.rehab_plans p
    join public.patient_cards c on c.id=p.card_id
    where c.practice_id=studio_id and p.state='open' limit 1;
  update rehab_private.plan_versions set starts=today+1,weeks=1
    where plan_id in (select p.id from rehab_private.rehab_plans p
      join public.patient_cards c on c.id=p.card_id where c.practice_id=studio_id);
  foreach offset_days in array array[-1,0,6,7] loop
    update rehab_private.plan_versions set starts=today+offset_days-6 where plan_id=plan;
    set local role authenticated;
    result:=public.reception(studio_id,'list','{}')->'metrics';
    reset role;
    if result is distinct from jsonb_build_object('active',8,'ending',
        case when offset_days in (0,6) then 1 else 0 end)
      then raise exception 'Unexpected metrics % for day %',result,offset_days; end if;
  end loop;
  update rehab_private.rehab_plans set state='paused' where id=plan;
  set local role authenticated;
  result:=public.reception(studio_id,'list','{}')->'metrics';
  if result is distinct from '{"active":7,"ending":0}'::jsonb then raise exception 'Pause %',result; end if;
  begin
    perform public.reception(other_id,'list','{}');
    raise exception 'Cross-clinic access';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;
