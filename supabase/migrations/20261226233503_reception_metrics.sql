-- Reuse the list operation's session, clinic, role checks and shared lock.
create function rehab_private.reception_list(studio uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  directory jsonb := rehab_private.reception(studio,'list','{}'::jsonb);
  today date := (now() at time zone 'Europe/Rome')::date;
begin
  return directory || jsonb_build_object('metrics', (
    select jsonb_build_object(
      'active',count(*),
      'ending',count(*) filter (where v.last_day between today and today+6)
    )
    from public.patient_cards c
    join rehab_private.rehab_plans p on p.card_id=c.id and p.state='open'
    join lateral (
      select starts + weeks*7 - 1 as last_day
      from rehab_private.plan_versions
      where plan_id=p.id and published_at is not null
      order by version desc limit 1
    ) v on true
    where c.practice_id=studio and not c.archived
  ));
end;
$$;
revoke all on function rehab_private.reception_list(uuid) from public,anon;
grant execute on function rehab_private.reception_list(uuid) to authenticated;

create or replace function public.reception(studio uuid,operation text,body jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case when $2='list' then rehab_private.reception_list($1)
              else rehab_private.reception($1,$2,$3) end
$$;
