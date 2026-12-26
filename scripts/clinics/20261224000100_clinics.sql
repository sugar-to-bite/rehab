-- Dedicated local database only. Never infer ownership from historical memberships.
alter table public.practices add column slug text not null unique
  check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$');
create table public.clinic_accounts (
  practice_id uuid not null references public.practices,
  email text not null check (email=lower(trim(email)) and length(email) between 3 and 254),
  alias text not null unique default (gen_random_uuid()::text || '@auth.example.test'),
  user_id uuid unique references auth.users,
  primary key (practice_id,email),
  unique (practice_id,user_id)
);
alter table public.clinic_accounts enable row level security;
revoke all on public.clinic_accounts from public,anon,authenticated;
grant select,insert,update on public.clinic_accounts to service_role;
alter table public.practice_memberships add constraint one_clinic unique(user_id),
  add constraint clinic_identity foreign key(practice_id,user_id)
    references public.clinic_accounts(practice_id,user_id);

create or replace function rehab_private.sync_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.patient_cards(practice_id,therapist_id,patient_id,full_name,email)
    select practice_id,new.therapist_id,user_id,split_part(email,'@',1),email
    from public.clinic_accounts where user_id=new.patient_id and practice_id=new.practice_id
  on conflict (practice_id,therapist_id,email) do update
    set patient_id=excluded.patient_id,invite_hash=null,expires_at=null
    where patient_cards.patient_id is null;
  if not found then raise exception 'account conflict'; end if;
  return new;
end $$;

-- Keep existing RPC checks and event history, resolving only contact addresses.
create view rehab_private.clinic_contacts as
  select a.user_id as id,a.email,u.email_confirmed_at
  from public.clinic_accounts a join auth.users u on u.id=a.user_id;
revoke all on rehab_private.clinic_contacts from public,anon,authenticated;
do $$
declare fn regprocedure;
begin
  foreach fn in array array['rehab_private.access_console(uuid,text,jsonb)'::regprocedure,
      'rehab_private.accept_invite_core(text)'::regprocedure] loop
    execute replace(pg_get_functiondef(fn),'auth.users','rehab_private.clinic_contacts');
  end loop;
end $$;
