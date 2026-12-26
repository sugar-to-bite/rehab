-- Aggregate only. The caller must hold a current admin grant in this practice.
create function rehab_private.clinic_dashboard(studio uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  today date := (now() at time zone 'Europe/Rome')::date;
  month_start date := date_trunc('month',today::timestamp)::date;
begin
  perform rehab_private.check_access(studio);
  if not exists(select from public.practice_memberships m
      where m.practice_id=studio and m.user_id=auth.uid() and m.is_admin and not m.suspended)
    then raise insufficient_privilege; end if;
  return (
    with cards as (
      select id,archived from public.patient_cards where practice_id=studio
    ), plans as (
      select p.id,p.state,c.archived,
        (select min(v.published_at) at time zone 'Europe/Rome'
          from rehab_private.plan_versions v where v.plan_id=p.id)::date as published,
        (select min(e.occurred_at) at time zone 'Europe/Rome'
          from rehab_private.plan_events e where e.plan_id=p.id and e.action='close')::date as closed
      from cards c join rehab_private.rehab_plans p on p.card_id=c.id
    ), periods as (
      select 'weeks' as span, today-27+i*7 as first_day,today-21+i*7 as last_day
      from generate_series(0,3) i
      union all
      select 'months',(month_start-i*interval '1 month')::date,
        least(today,(month_start+(1-i)*interval '1 month')::date-1)
      from generate_series(0,5) i
    ), totals as (
      select span,first_day,last_day,
        count(*) filter(where published between first_day and last_day) as opened,
        count(*) filter(where state='closed' and closed between first_day and last_day) as finished
      from periods left join plans on published is not null
        and (published between first_day and last_day or closed between first_day and last_day)
      group by span,first_day,last_day
    ), sessions as (
      select f.sent, f.history->-1->'data'->'items' as items
      from plans p cross join lateral rehab_private.calendar(p.id,today) k
      left join rehab_private.feedback f on f.plan=p.id and f.day=k.d
      where p.published is not null and k.d between today-27 and today and not coalesce(f.interrupted,false)
    )
    select jsonb_build_object(
      'today',today,
      'patients',(select count(*) from cards),
      'archived',(select count(*) from cards where archived),
      'therapists',(select count(*) from public.practice_memberships where practice_id=studio
        and role='therapist' and not suspended),
      'active',count(*) filter(where state='open' and published is not null and not archived),
      'paused',count(*) filter(where state='paused' and published is not null),
      'closed',count(*) filter(where state='closed' and published is not null),
      'weeks',(select jsonb_agg(to_jsonb(t)-'span' order by first_day) from totals t where span='weeks'),
      'months',(select jsonb_agg(to_jsonb(t)-'span' order by first_day) from totals t where span='months'),
      'sessions',(select jsonb_build_object(
        'scheduled',count(*),'reported',count(sent),
        'complete',count(*) filter(where sent is not null and jsonb_array_length(items)>0
          and not exists(select from jsonb_array_elements(items) i where i->>'status' is distinct from 'Completo'))
      ) from sessions)
    ) from plans
  );
end $$;
create function public.clinic_dashboard(studio uuid)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.clinic_dashboard($1)
$$;
revoke all on function public.clinic_dashboard,rehab_private.clinic_dashboard from public,anon;
grant execute on function public.clinic_dashboard,rehab_private.clinic_dashboard to authenticated;
