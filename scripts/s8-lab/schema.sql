begin;
create schema if not exists lab;
create table if not exists lab.clinics(id uuid primary key, slug text unique not null);
create table if not exists lab.accounts(
  id uuid primary key references auth.users,
  clinic uuid not null references lab.clinics,
  email text not null check(email=lower(trim(email))),
  unique(clinic,email), unique(clinic,id)
);
create table if not exists lab.patients(
  clinic uuid references lab.clinics, id uuid, primary key(clinic,id)
);
create table if not exists lab.assignments(
  clinic uuid not null, patient uuid not null, staff uuid not null,
  foreign key(clinic,patient) references lab.patients,
  foreign key(clinic,staff) references lab.accounts(clinic,id)
);
create table if not exists lab.paths(
  clinic uuid not null, patient uuid not null,
  foreign key(clinic,patient) references lab.patients
);
grant usage on schema lab to authenticated;
grant select on all tables in schema lab to authenticated;
alter table lab.accounts enable row level security;
drop policy if exists own on lab.accounts;
create policy own on lab.accounts for select to authenticated using(id=auth.uid());
do $$
declare t text;
begin
  foreach t in array array['patients','assignments','paths'] loop
    execute format('alter table lab.%I enable row level security',t);
    execute format('drop policy if exists scoped on lab.%I',t);
    execute format('create policy scoped on lab.%I for select to authenticated
      using(clinic in (select clinic from lab.accounts where id=auth.uid()))',t);
  end loop;
end $$;
revoke select on lab.clinics from authenticated;
create or replace function public.s8_probe(slug text) returns boolean
language sql security invoker as $$
  select exists(select from lab.accounts a join lab.patients p using(clinic)
    join lab.assignments s on s.clinic=p.clinic and s.patient=p.id
    join lab.paths r on r.clinic=p.clinic and r.patient=p.id
    where a.id=auth.uid() and a.clinic::text=slug)
$$;
revoke execute on function public.s8_probe from public, anon;
grant execute on function public.s8_probe to authenticated;
insert into lab.clinics values (':ca', 'a-:ca'),(':cb','b-:cb');
insert into lab.accounts values (':ua',':ca',':mail'),(':ub',':cb',':mail');
insert into lab.patients values (':ca',':pa'),(':cb',':pb');
insert into lab.assignments values (':ca',':pa',':ua'),(':cb',':pb',':ub');
insert into lab.paths values (':ca',':pa'),(':cb',':pb');
do $$
begin
  begin
    insert into lab.assignments values (':ca',':pa',':ub');
    raise exception 'wrong staff accepted';
  exception when foreign_key_violation then null; end;
  begin
    insert into lab.paths values (':ca',':pb');
    raise exception 'wrong patient accepted';
  exception when foreign_key_violation then null; end;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub',':ua',true);
do $$
begin
  if (select count(*) from lab.patients)<>1 or (select count(*) from lab.assignments)<>1
    or (select count(*) from lab.paths)<>1 or not public.s8_probe(':ca') or public.s8_probe(':cb')
    then raise exception 'RLS failed'; end if;
end $$;
commit;
notify pgrst,'reload schema';
