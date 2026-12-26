-- S8-03. Only the dedicated clinic stack uses this role model.
alter table public.practice_memberships
  drop constraint practice_memberships_role_check,
  add constraint practice_memberships_role_check
    check (role in ('patient','admin','therapist','secretary')),
  add constraint admin_requires_grant check (role <> 'admin' or is_admin);

-- An unlinked record is not an assignment. The existing active-session,
-- suspension and revocation checks remain mandatory for all clinical writes.
create or replace function rehab_private.open_card(cid uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists (
    select from public.patient_cards c
    join public.care_assignments a using(practice_id,therapist_id,patient_id)
    where c.id=cid and a.revoked_at is null and auth.uid() in (c.therapist_id,c.patient_id)
      and rehab_private.active_member(c.practice_id,c.therapist_id)
      and rehab_private.active_member(c.practice_id,c.patient_id)
  )
$$;

-- Retire pre-clinic self-assignment, QR invitations and termination by therapists.
revoke execute on function public.manage_card,rehab_private.manage_card,
  public.accept_invite,rehab_private.accept_invite from public,anon,authenticated;
alter function rehab_private.access_console(uuid,text,jsonb) rename to personnel_console;
revoke execute on function rehab_private.personnel_console from public,anon,authenticated;
create function rehab_private.access_console(studio uuid,operation text,body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not rehab_private.live_session() or not exists (
    select from public.practice_memberships where practice_id=studio
      and user_id=auth.uid() and is_admin and not suspended
  ) then raise insufficient_privilege; end if;
  if operation is null or operation not in ('overview','grant','demote','suspend','reactivate')
    or (operation <> 'overview' and not exists (
      select from public.practice_memberships where practice_id=studio
      and user_id=(body->>'member')::uuid and role<>'patient'
    )) then raise insufficient_privilege; end if;
  return rehab_private.personnel_console(studio,operation,body);
end $$;
revoke all on function rehab_private.access_console from public,anon;
grant execute on function rehab_private.access_console to authenticated;

-- Administrative reads never expand open_card, the therapist RLS policies or
-- the clinical write RPCs. No invite hashes or authentication aliases leave SQL.
create function rehab_private.clinic_review(studio uuid, card uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  item public.patient_cards;
  today date := (now() at time zone 'Europe/Rome')::date;
begin
  perform rehab_private.check_access(studio);
  if not exists (select from public.practice_memberships
    where practice_id=studio and user_id=auth.uid() and is_admin and not suspended)
    then raise insufficient_privilege; end if;

  if card is null then
    return (select coalesce(jsonb_agg(jsonb_build_object(
      'id',c.id,'full_name',c.full_name,'email',c.email,'archived',c.archived,
      'assigned',c.therapist_id=auth.uid() and rehab_private.open_card(c.id)
    ) order by c.full_name,c.id),'[]')
    from public.patient_cards c where c.practice_id=studio);
  end if;
  select * into item from public.patient_cards where practice_id=studio and id=card;
  if not found then raise insufficient_privilege; end if;
  return jsonb_build_object(
    'patient',jsonb_build_object('id',item.id,'full_name',item.full_name,
      'email',item.email,'archived',item.archived,'patient_id',item.patient_id),
    'assessments',(select coalesce(jsonb_agg(a order by a.recorded_at desc),'[]')
      from public.clinical_assessments a where a.card_id=item.id),
    'plans',(select coalesce(jsonb_agg(jsonb_build_object(
      'id',p.id,'state',p.state,'revision',p.revision,
      'versions',(select coalesce(jsonb_agg(rehab_private.plan_document(v) order by v.version desc),'[]')
        from rehab_private.plan_versions v where v.plan_id=p.id),
      'events',(select coalesce(jsonb_agg(jsonb_build_object('action',e.action,
        'version',e.version,'author',e.author,'at',e.occurred_at) order by e.id desc),'[]')
        from rehab_private.plan_events e where e.plan_id=p.id)
      ) order by p.created_at desc),'[]') from rehab_private.rehab_plans p where p.card_id=item.id),
    'records',(select coalesce(jsonb_agg(jsonb_build_object(
      'plan',p.id,'day',k.d,'vid',v.id,'version',v.version,'objective',v.objective,'author',v.author,
      'changed',exists(select from rehab_private.plan_versions n where n.plan_id=p.id
        and n.published_at is not null and n.version>v.version),
      'restrictions',v.restrictions,'started',b.plan is not null,'stopped',coalesce(b.interrupted,false),
      'editable',false,'history',coalesce(b.history,'[]'),
      'items',(select coalesce(jsonb_agg(x.snapshot order by s.position),'[]')
        from rehab_private.session_exercises s join rehab_private.plan_exercises x using(version_id,position)
        where s.version_id=v.id and s.session_date=k.d)
      ) order by k.d desc,p.id),'[]')
      from rehab_private.rehab_plans p cross join lateral rehab_private.calendar(p.id,today) k
      join rehab_private.plan_versions v on v.id=k.version_key
      left join rehab_private.feedback b on b.plan=p.id and b.day=k.d where p.card_id=item.id)
  );
end $$;
create function public.clinic_review(studio uuid,card uuid default null)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.clinic_review($1,$2)
$$;
revoke all on function public.clinic_review,rehab_private.clinic_review from public,anon;
grant execute on function public.clinic_review,rehab_private.clinic_review to authenticated;
