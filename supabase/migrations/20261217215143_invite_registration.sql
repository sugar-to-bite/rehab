-- Conoscere un indirizzo non basta a verificare se esiste una scheda.
grant usage on schema rehab_private to anon;
create function rehab_private.registration_allowed(secret text, address text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.patient_cards
    where secret ~ '^[a-f0-9]{64}$' and invite_hash=sha256(convert_to(secret,'UTF8'))
    and expires_at>now() and email=lower(btrim(address))
    and not archived and patient_id is null
  )
$$;
create function public.registration_allowed(secret text,address text) returns boolean
language sql stable security invoker set search_path = '' as $$
  select rehab_private.registration_allowed(secret,address)
$$;
revoke all on function public.registration_allowed(text,text),rehab_private.registration_allowed(text,text)
  from public,anon,authenticated;
grant execute on function public.registration_allowed(text,text),rehab_private.registration_allowed(text,text)
  to anon;
