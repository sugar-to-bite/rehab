-- Run only against the two demo clinics, with no persistent changes.
begin;
do $$
declare
  a uuid := (select id from public.practices where slug='aurora');
  b uuid := (select id from public.practices where slug='bosco');
  therapist uuid := (select user_id from public.clinic_accounts where practice_id=a and email='fisio@example.test');
  patient uuid := (select user_id from public.clinic_accounts where practice_id=b and email='paziente@example.test');
begin
  if a is null or b is null or therapist is null or patient is null then raise exception 'Missing fixtures'; end if;
  if (select count(distinct c.practice_id) from public.patient_cards c
    join public.care_assignments ca using(practice_id,therapist_id,patient_id)
    join rehab_private.rehab_plans p on p.card_id=c.id
    join rehab_private.plan_versions v on v.plan_id=p.id
    join public.practices pr on pr.id=c.practice_id
    where pr.id in (a,b) and v.objective='Percorso dimostrativo '||pr.slug) <> 2
    then raise exception 'Wrong plan'; end if;
  begin
    insert into public.practice_memberships(practice_id,user_id,role) values (b,therapist,'therapist');
    raise exception 'Second clinic accepted';
  exception when unique_violation or foreign_key_violation then null; end;
  begin
    insert into public.care_assignments(practice_id,therapist_id,patient_id) values (a,therapist,patient);
    raise exception 'Cross-clinic assignment accepted';
  exception when foreign_key_violation then null; end;
  begin
    insert into public.clinic_accounts(practice_id,email) values (a,'fisio@example.test');
    raise exception 'Duplicate address accepted';
  exception when unique_violation then null; end;
end $$;
rollback;
