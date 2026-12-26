-- The clinic stack accepts email codes only. No legacy registration lookup.
revoke execute on function public.registration_allowed,rehab_private.registration_allowed
  from public,anon,authenticated;

-- Remove the route to a cancelled code before the app can exchange it for
-- an Auth session. Activation already checks the card under the clinic lock.
create function rehab_private.invalidate_patient_alias() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  update public.clinic_accounts a set alias=default
    where a.practice_id=old.practice_id and a.email=old.email and a.user_id is null
      and sha256(convert_to(a.alias,'UTF8'))=old.invite_hash;
  return new;
end $$;
revoke all on function rehab_private.invalidate_patient_alias from public,anon,authenticated;
create trigger invalidate_patient_alias after update of invite_hash on public.patient_cards
  for each row when (old.invite_hash is not null and new.invite_hash is null and new.patient_id is null)
  execute function rehab_private.invalidate_patient_alias();

-- Expose only the next allowed send time, even after cancellation. Keep
-- authorization, the 60-second server check and the contact projection together.
do $$
declare
  original text := pg_get_functiondef('rehab_private.reception(uuid,text,jsonb)'::regprocedure);
  amended text;
begin
  amended:=replace(original, $old$'expires',c.expires_at,$old$,
    $new$'expires',c.expires_at,'retry_at',c.sent_at+interval '60 seconds',$new$);
  if amended=original then raise exception 'Unexpected reception projection'; end if;
  execute amended;
end $$;
