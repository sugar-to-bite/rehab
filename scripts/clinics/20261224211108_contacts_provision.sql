-- The operator can insert practices, but has no usage on rehab_private.
-- Move only the invoker helper. Its existing EXECUTE grant is service_role only.
alter function rehab_private.initial_contacts(uuid,text) set schema public;
create or replace function rehab_private.seed_contacts() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  perform public.initial_contacts(new.id,new.slug);
  return new;
end $$;
