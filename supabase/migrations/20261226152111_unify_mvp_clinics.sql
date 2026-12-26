-- One-time consolidation of the MVP database. Fresh installations have no d9 tables.
do $unify$
declare
  obj record;
  removed int;
  definition text;
begin
  if to_regclass('public.d9_practices') is null then return; end if;
  lock table public.practices, public.d9_practices, public.d9_clinic_accounts in access exclusive mode;
  if (select count(*) from public.practices) <> 1
    or (select count(*) from auth.users) <> 44
    or (select count(*) from public.d9_clinic_accounts where user_id is not null) <> 39
    or (select array_agg(slug order by slug) from public.d9_practices) <> array['aurora','bosco']
    or exists(select from public.practice_memberships m join public.d9_clinic_accounts a using(user_id))
    then raise exception 'Unexpected MVP data'; end if;

  create temp table old_test_users on commit drop as
    select u.id from auth.users u where not exists
      (select from public.d9_clinic_accounts a where a.user_id=u.id)
    and u.created_at < (select min(t.created_at) from auth.users t join public.d9_clinic_accounts a on a.user_id=t.id);
  if (select count(*) from old_test_users) <> 5 then raise exception 'Unexpected accounts'; end if;

  drop function public.accept_invite, public.access_console, public.manage_card,
    public.personal_templates, public.read_plans, public.registration_allowed,
    public.sessions, public.staff_registration, public.write_plan;
  drop schema rehab_private cascade;
  drop table public.clinical_assessments, public.exercises, public.patient_cards,
    public.care_assignments, public.practice_memberships, public.practices;
  delete from auth.users u using old_test_users t where u.id=t.id;
  get diagnostics removed = row_count;
  if removed <> 5 then raise exception 'Wrong user count'; end if;

  alter schema d9_private rename to rehab_private;
  for obj in select relname from pg_class where relnamespace='public'::regnamespace
    and relkind='r' and left(relname,3)='d9_' loop
    execute format('alter table public.%I rename to %I',obj.relname,substr(obj.relname,4));
  end loop;
  for obj in select conrelid::regclass as tbl, conname from pg_constraint
    where connamespace='public'::regnamespace and left(conname,3)='d9_' loop
    execute format('alter table %s rename constraint %I to %I',obj.tbl,obj.conname,substr(obj.conname,4));
  end loop;
  for obj in select relname from pg_class where relnamespace='public'::regnamespace
    and relkind='i' and left(relname,3)='d9_' loop
    execute format('alter index public.%I rename to %I',obj.relname,substr(obj.relname,4));
  end loop;
  for obj in select oid::regprocedure as fn,proname from pg_proc
    where pronamespace='public'::regnamespace and left(proname,3)='d9_' loop
    execute format('alter function %s rename to %I',obj.fn,substr(obj.proname,4));
  end loop;
  for obj in select oid from pg_proc where pronamespace in ('rehab_private'::regnamespace,'public'::regnamespace)
    and position('d9_' in prosrc)>0 loop
    definition := pg_get_functiondef(obj.oid);
    execute replace(replace(definition,'d9_private.', 'rehab_private.'),'d9_', '');
  end loop;
  if (select count(*) from auth.users)<>39 or (select count(*) from public.practice_memberships)<>39
    or (select count(*) from public.patient_cards)<>30 or (select count(*) from rehab_private.rehab_plans)<>20
    or (select count(*) from pg_class where relnamespace='public'::regnamespace and relkind='r' and relrowsecurity)<>8
    then raise exception 'Incomplete consolidation'; end if;
  notify pgrst, 'reload schema';
end $unify$;
