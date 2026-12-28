-- Published milestones and the patient's own submitted answers, including closed plans.
create function rehab_private.patient_journey(studio uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  perform rehab_private.check_access(studio);
  if not exists (select from public.practice_memberships m
      where m.practice_id=studio and m.user_id=auth.uid() and m.role='patient')
    then raise insufficient_privilege; end if;

  return (select coalesce(jsonb_agg(jsonb_build_object(
    'id',v.id,'version',v.version,'objective',v.objective,'phase',v.phase,
    'published',v.published_at,'state',p.state,'author',v.author,
    'reports',(select coalesce(jsonb_agg(jsonb_build_object(
      'day',f.day,'after',f.history->-1->'data'->>'after',
      'effort',array(select item->>'effort'
        from jsonb_array_elements(f.history->-1->'data'->'items') item
        where item->>'status' in ('Completo','Parziale') and item->>'effort' is not null)
    ) order by f.day desc),'[]'::jsonb)
    from rehab_private.feedback f where f.plan=p.id and f.vid=v.id and f.sent is not null)
  ) order by v.published_at desc,v.version desc),'[]'::jsonb)
  from public.patient_cards c
  join rehab_private.rehab_plans p on p.card_id=c.id
  join rehab_private.plan_versions v on v.plan_id=p.id and v.published_at is not null
  where c.practice_id=studio and c.patient_id=auth.uid());
end;
$$;

create function public.patient_journey(studio uuid)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.patient_journey($1)
$$;
revoke all on function public.patient_journey(uuid),rehab_private.patient_journey(uuid) from public,anon;
grant execute on function public.patient_journey(uuid),rehab_private.patient_journey(uuid) to authenticated;
