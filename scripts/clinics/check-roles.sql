-- Use the local browser sessions, with all test mutations rolled back.
begin;
create temp table actors as
  select a.user_id,split_part(a.email,'@',1) as account,
    (select s.id from auth.sessions s where s.user_id=a.user_id order by s.created_at desc limit 1) sid
  from public.clinic_accounts a join public.practices p on p.id=a.practice_id
  where p.slug='aurora';
create temp table fixtures as
  select p.slug,p.id studio,c.id card,c.email,r.revision
  from public.practices p join public.patient_cards c on c.practice_id=p.id
  join rehab_private.rehab_plans r on r.card_id=c.id where r.state='open';
grant select on actors,fixtures to authenticated;
create function pg_temp.login_as(who text) returns void language plpgsql as $$
declare u actors;
begin
  select * into strict u from actors where account=who;
  if u.sid is null then raise exception 'Missing session for %',who; end if;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u.user_id,'session_id',u.sid)::text,true);
  if not rehab_private.live_session() then raise exception 'Inactive session'; end if;
end $$;
create function pg_temp.reject_write(f fixtures) returns void language plpgsql as $$
begin
  begin
    insert into public.clinical_assessments(card_id,summary) values(f.card,'Prova negata');
    raise exception 'Unexpected assessment write';
  exception when insufficient_privilege then null; end;
  begin
    perform public.write_plan(f.studio,f.card,f.revision,'save',
      '{"objective":"Prova","phase":"Demo","restrictions":"","starts":"2026-12-24","weeks":1,"items":[]}',false);
    raise exception 'Unexpected plan write';
  exception when insufficient_privilege then null; end;
  begin
    perform public.personal_templates(f.studio,'apply',jsonb_build_object('card',f.card));
    raise exception 'Unexpected template application';
  exception when insufficient_privilege then null; end;
end $$;
set local role authenticated;
do $$
declare
  a fixtures;
  b fixtures;
  other fixtures;
  member jsonb := jsonb_build_object('member',(select user_id from actors where account='fisio2'));
  who text;
begin
  select * into strict a from fixtures where slug='aurora' and email='paziente@example.test';
  select * into strict b from fixtures where slug='aurora' and email='paziente2@example.test';
  select * into strict other from fixtures where slug='bosco' and email='paziente@example.test';
  foreach who in array array['segreteria','paziente','fisio'] loop
    perform pg_temp.login_as(who);
    begin
      perform public.clinic_review(a.studio,b.card);
      raise exception 'Unexpected administrative read by %',who;
    exception when insufficient_privilege then null; end;
    begin
      perform public.access_console(a.studio,'grant',member);
      raise exception 'Unexpected privilege grant';
    exception when insufficient_privilege then null; end;
    perform pg_temp.reject_write(b);
  end loop;
  perform pg_temp.login_as('fisio2');
  perform pg_temp.reject_write(a);
  insert into public.clinical_assessments(card_id,summary,notes) values(b.card,'Prova S8-03','Nota clinica');
  perform public.write_plan(b.studio,b.card,b.revision,'save',
    '{"objective":"Modifica assegnata","phase":"Demo","restrictions":"","starts":"2026-12-24","weeks":1,"items":[]}',false);
  if not exists(select from public.clinical_assessments where card_id=b.card)
    or exists(select from public.patient_cards where id=a.card) then raise exception 'Therapist scope'; end if;
  perform pg_temp.login_as('admin');
  perform pg_temp.reject_write(a);
  if public.clinic_review(b.studio,b.card)#>>'{assessments,0,notes}' is distinct from 'Nota clinica'
    or public.clinic_review(b.studio,b.card)#>>'{plans,0,versions,0,objective}' is distinct from 'Modifica assegnata'
    then raise exception 'Incomplete review'; end if;
  begin
    perform public.clinic_review(a.studio,other.card);
    raise exception 'Foreign card accepted';
  exception when insufficient_privilege then null; end;
  begin
    perform public.clinic_review(other.studio,null);
    raise exception 'Foreign clinic accepted';
  exception when insufficient_privilege then null; end;
  if public.access_console(a.studio,'demote',member) ? 'error' then raise exception 'Demotion failed'; end if;
  perform pg_temp.login_as('fisio2');
  begin
    perform public.clinic_review(a.studio,a.card);
    raise exception 'Access survived demotion';
  exception when insufficient_privilege then null; end;
  if not exists(select from public.patient_cards where id=b.card) then raise exception 'Assignment lost'; end if;
  perform pg_temp.login_as('admin');
  if public.access_console(a.studio,'grant',member) ? 'error' then raise exception 'Grant failed'; end if;
  perform pg_temp.login_as('fisio2');
  perform public.clinic_review(a.studio,a.card);
  perform pg_temp.reject_write(a);
end $$;
rollback;
