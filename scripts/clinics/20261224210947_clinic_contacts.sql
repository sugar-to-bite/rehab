-- Only the isolated clinic stacks use these fictional contact details.
create table public.practice_contacts (
  practice_id uuid primary key references public.practices(id) on delete cascade,
  address text check (length(btrim(address)) between 1 and 200 and address !~ '[[:cntrl:]]'),
  phone text check (phone ~ '^[+][1-9][0-9]{6,14}$'),
  whatsapp text check (whatsapp ~ '^[+][1-9][0-9]{6,14}$'),
  email text check (length(email)<=254 and email ~ '^[A-Za-z0-9_+-]+([.][A-Za-z0-9_+-]+)*@([a-z0-9-]+[.])+[a-z]{2,63}$'),
  website text check (length(website)<=300 and website ~ '^https://([a-z0-9-]+[.])+[a-z]{2,63}(/[a-zA-Z0-9_./~-]*)?$'),
  hours text check (length(btrim(hours)) between 1 and 400),
  revision uuid not null default gen_random_uuid()
);
alter table public.practice_contacts enable row level security;
revoke all on public.practice_contacts from public,anon,authenticated;
grant select,update(address,phone,whatsapp,email,website,hours) on public.practice_contacts to authenticated;
grant select,insert,update on public.practice_contacts to service_role;
create policy read_contacts on public.practice_contacts for select to authenticated
  using ((select rehab_private.live_session()) and practice_id in (
    select practice_id from public.practice_memberships where user_id=(select auth.uid()) and not suspended
  ));
-- With no separate WITH CHECK, the same predicate is applied to the new row.
create policy manage_contacts on public.practice_contacts for update to authenticated
  using ((select rehab_private.live_session()) and practice_id in (
    select practice_id from public.practice_memberships where user_id=(select auth.uid()) and is_admin and not suspended
  ));

create function rehab_private.contact_revision() returns trigger
language plpgsql set search_path='' as $$
begin
  new.revision:=gen_random_uuid();
  return new;
end $$;
revoke all on function rehab_private.contact_revision from public,anon,authenticated;
create trigger contact_revision before update on public.practice_contacts
  for each row execute function rehab_private.contact_revision();

create function rehab_private.initial_contacts(sid uuid, slug text) returns void
language sql security invoker set search_path='' as $$
  insert into public.practice_contacts(practice_id,address,phone,whatsapp,email,website,hours)
  select sid,d.address,d.phone,d.whatsapp,'info@'||slug||'.example.test',
    'https://'||slug||'.example.test',d.hours
  from (values
    ('aurora','Via della Luce 12, Milano','+12025550121','+12025550122',E'Lun – Ven   08:00 – 19:00\nSab   09:00 – 13:00'),
    ('bosco','Via degli Abeti 8, Torino','+12025550131','+12025550132',E'Lun – Ven   09:00 – 18:00\nSab e Dom   Chiuso')
  ) as d(code,address,phone,whatsapp,hours) where d.code=slug;
  insert into public.practice_contacts(practice_id) values(sid) on conflict do nothing;
$$;
create function rehab_private.seed_contacts() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  perform rehab_private.initial_contacts(new.id,new.slug);
  return new;
end $$;
revoke all on function rehab_private.initial_contacts,rehab_private.seed_contacts from public,anon,authenticated;
grant execute on function rehab_private.initial_contacts to service_role;
create trigger seed_contacts after insert on public.practices
  for each row execute function rehab_private.seed_contacts();
select rehab_private.initial_contacts(id,slug) from public.practices;
