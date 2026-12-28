create function rehab_private.patient_profile(studio uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  profile jsonb;
begin
  perform rehab_private.check_access(studio);
  select jsonb_build_object('name',c.full_name,'email',a.email,'archived',c.archived)
    into profile
    from public.patient_cards c
    join public.clinic_accounts a on a.practice_id=c.practice_id and a.user_id=c.patient_id
    join public.practice_memberships m on m.practice_id=c.practice_id and m.user_id=c.patient_id
    where c.practice_id=studio and c.patient_id=auth.uid() and m.role='patient';
  if profile is null then raise insufficient_privilege; end if;
  return profile;
end;
$$;

create function public.patient_profile(studio uuid)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.patient_profile($1)
$$;
revoke all on function public.patient_profile(uuid),rehab_private.patient_profile(uuid) from public,anon;
grant execute on function public.patient_profile(uuid),rehab_private.patient_profile(uuid) to authenticated;
