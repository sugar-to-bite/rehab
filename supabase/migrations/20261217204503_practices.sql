-- Provisioning is reserved to a trusted operator. No clinical data in these tables.
create table public.practices (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120)
);

create table public.practice_memberships (
  practice_id uuid not null references public.practices(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('therapist', 'patient')),
  primary key (practice_id, user_id),
  unique (practice_id, user_id, role)
);
create index memberships_by_user on public.practice_memberships (user_id, practice_id);

create table public.care_assignments (
  practice_id uuid not null,
  therapist_id uuid not null,
  patient_id uuid not null,
  therapist_role text generated always as ('therapist'::text) stored,
  patient_role text generated always as ('patient'::text) stored,
  primary key (practice_id, therapist_id, patient_id),
  foreign key (practice_id, therapist_id, therapist_role)
    references public.practice_memberships (practice_id, user_id, role) on delete cascade,
  foreign key (practice_id, patient_id, patient_role)
    references public.practice_memberships (practice_id, user_id, role) on delete cascade
);
create index assignments_by_patient on public.care_assignments (patient_id, practice_id);
create index assignments_by_therapist on public.care_assignments (therapist_id, practice_id);

alter table public.practices enable row level security;
alter table public.practice_memberships enable row level security;
alter table public.care_assignments enable row level security;

revoke all on public.practices, public.practice_memberships, public.care_assignments
  from public, anon, authenticated;
grant select on public.practices, public.practice_memberships, public.care_assignments
  to authenticated;

create policy own_memberships on public.practice_memberships
  for select to authenticated using (user_id = (select auth.uid()));
create policy joined_practices on public.practices
  for select to authenticated using (
    id in (select practice_id from public.practice_memberships where user_id = (select auth.uid()))
  );
create policy assigned_participants on public.care_assignments
  for select to authenticated using (
    therapist_id = (select auth.uid()) or patient_id = (select auth.uid())
  );
