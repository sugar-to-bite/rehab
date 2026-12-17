-- Directory privata per professionista. Il token in chiaro viene restituito una sola volta.
create schema if not exists rehab_private;
revoke all on schema rehab_private from public, anon, authenticated;
grant usage on schema rehab_private to authenticated;

create table public.patient_cards (
  id uuid primary key default gen_random_uuid(),
  practice_id uuid not null,
  therapist_id uuid not null,
  therapist_role text generated always as ('therapist'::text) stored,
  patient_id uuid,
  full_name text not null check (length(btrim(full_name)) between 1 and 100),
  email text not null check (email = lower(btrim(email)) and length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  archived boolean not null default false,
  invite_hash bytea unique,
  expires_at timestamptz,
  unique (practice_id, therapist_id, email),
  unique (practice_id, therapist_id, patient_id),
  foreign key (practice_id, therapist_id, therapist_role)
    references public.practice_memberships(practice_id,user_id,role) on delete cascade,
  foreign key (practice_id, therapist_id, patient_id)
    references public.care_assignments(practice_id,therapist_id,patient_id) on delete cascade,
  check ((invite_hash is null) = (expires_at is null)),
  check (invite_hash is null or (patient_id is null and not archived))
);
alter table public.patient_cards enable row level security;
revoke all on public.patient_cards from public, anon, authenticated;
grant select (id,practice_id,therapist_id,patient_id,full_name,email,archived,expires_at)
  on public.patient_cards to authenticated;
create policy therapist_directory on public.patient_cards for select to authenticated
  using (therapist_id = (select auth.uid()));

-- Anche le assegnazioni preesistenti e quelle create dall'operatore hanno una scheda.
create function rehab_private.sync_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.patient_cards(practice_id,therapist_id,patient_id,full_name,email)
    select new.practice_id,new.therapist_id,new.patient_id,split_part(email,'@',1),lower(email)
    from auth.users where id=new.patient_id
  on conflict (practice_id,therapist_id,email) do update
    set patient_id=excluded.patient_id,invite_hash=null,expires_at=null
    where patient_cards.patient_id is null;
  if not found then raise exception 'account conflict'; end if;
  return new;
end $$;
revoke all on function rehab_private.sync_assignment() from public,anon,authenticated;
create trigger attach_patient after insert on public.care_assignments
  for each row execute function rehab_private.sync_assignment();

insert into public.patient_cards(practice_id,therapist_id,patient_id,full_name,email)
  select a.practice_id,a.therapist_id,a.patient_id,split_part(u.email,'@',1),lower(u.email)
  from public.care_assignments a join auth.users u on u.id=a.patient_id;

create function rehab_private.manage_card(studio uuid, operation text, card uuid, person text, address text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  item public.patient_cards%rowtype;
  secret text;
begin
  if actor is null or not exists (select 1 from public.practice_memberships
    where practice_id=studio and user_id=actor and role='therapist')
    then raise exception 'forbidden' using errcode='42501'; end if;
  if operation='create' then
    insert into public.patient_cards(practice_id,therapist_id,full_name,email)
      values(studio,actor,btrim(person),lower(btrim(address)));
    return 'created';
  end if;
  select * into item from public.patient_cards
    where practice_id=studio and therapist_id=actor and id=card for update;
  if not found then raise exception 'not available'; end if;
  if operation='edit' and not item.archived then
    if item.patient_id is not null and item.email is distinct from lower(btrim(address))
      then raise exception 'linked email'; end if;
    update public.patient_cards set full_name=btrim(person), email=lower(btrim(address)),
      invite_hash=null, expires_at=null where id=card;
  elsif operation in ('archive','restore','revoke') then
    update public.patient_cards set archived=case when operation='revoke' then archived
      else operation='archive' end, invite_hash=null,expires_at=null where id=card;
  elsif operation='invite' and not item.archived and item.patient_id is null then
    secret := replace(gen_random_uuid()::text || gen_random_uuid()::text,'-','');
    update public.patient_cards set invite_hash=sha256(convert_to(secret,'UTF8')),
      expires_at=clock_timestamp()+interval '72 hours' where id=card;
    return secret;
  else raise exception 'invalid action';
  end if;
  return 'updated';
end $$;

create function rehab_private.accept_invite(secret text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  item public.patient_cards%rowtype;
begin
  if actor is null or secret is null or secret !~ '^[a-f0-9]{64}$' then return null; end if;
  select c.* into item from public.patient_cards c
    join auth.users u on u.id=actor and u.email_confirmed_at is not null and lower(u.email)=c.email
    where c.invite_hash=sha256(convert_to(secret,'UTF8')) and c.expires_at>clock_timestamp()
      and not c.archived and c.patient_id is null and c.therapist_id<>actor
    for update of c;
  if not found then return null; end if;
  insert into public.practice_memberships(practice_id,user_id,role)
    values(item.practice_id,actor,'patient') on conflict do nothing;
  if not exists (select 1 from public.practice_memberships where practice_id=item.practice_id
    and user_id=actor and role='patient') then return null; end if;
  -- Il trigger sulla nuova assegnazione consuma l'invito nella stessa transazione.
  insert into public.care_assignments(practice_id,therapist_id,patient_id)
    values(item.practice_id,item.therapist_id,actor);
  if not exists (select 1 from public.patient_cards where id=item.id and patient_id=actor)
    then raise exception 'invite conflict'; end if;
  return item.practice_id;
end $$;

create function public.manage_card(studio uuid, operation text, card uuid, person text, address text)
returns text language sql security invoker set search_path = '' as $$
  select rehab_private.manage_card(studio,operation,card,person,address)
$$;
create function public.accept_invite(secret text) returns uuid
language sql security invoker set search_path = '' as $$
  select rehab_private.accept_invite(secret)
$$;
revoke all on function public.manage_card(uuid,text,uuid,text,text), public.accept_invite(text),
  rehab_private.manage_card(uuid,text,uuid,text,text), rehab_private.accept_invite(text)
  from public, anon, authenticated;
grant execute on function public.manage_card(uuid,text,uuid,text,text), public.accept_invite(text),
  rehab_private.manage_card(uuid,text,uuid,text,text), rehab_private.accept_invite(text)
  to authenticated;
