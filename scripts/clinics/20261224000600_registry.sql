-- Keep the same canonical spelling for every write, including direct RPC calls.
create function rehab_private.normalize_patient_name() returns trigger
language plpgsql set search_path='' as $$
begin
  new.full_name := btrim(regexp_replace(new.full_name,'[[:space:]]+',' ','g'));
  return new;
end $$;
revoke all on function rehab_private.normalize_patient_name from public,anon,authenticated;
create trigger normalize_patient_name before insert or update of full_name
  on public.patient_cards for each row execute function rehab_private.normalize_patient_name();

alter table public.patient_cards add constraint patient_email_local_part check (
  split_part(email,'@',1) ~ '^[a-z0-9_+-]+([.][a-z0-9_+-]+)*$'
  and length(split_part(email,'@',1)) <= 64
);
