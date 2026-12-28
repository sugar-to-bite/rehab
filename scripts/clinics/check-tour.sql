-- S9-12. Run on rehab-demo after the browser logins. No mail or persistent changes.
begin;
create temp table tour_users as
  select p.slug,p.id studio,split_part(a.email,'@',1) login,a.user_id uid,
    jsonb_build_object('sub',a.user_id,'session_id',
      (select id from auth.sessions s where s.user_id=a.user_id order by created_at desc limit 1))::text claims
  from public.practices p join public.clinic_accounts a on a.practice_id=p.id;
grant select on tour_users to authenticated;
set local role authenticated;
do $$
declare
  office tour_users;
  first_pt tour_users;
  second_pt tour_users;
  sid uuid;
  card_id uuid;
  item jsonb;
  original jsonb;
  plans jsonb;
  reports jsonb;
  notice jsonb;
begin
  for office in select * from tour_users where login='segreteria' loop
    sid:=office.studio;
    select * into strict first_pt from tour_users where studio=sid and login='fisio1';
    select * into strict second_pt from tour_users where studio=sid and login='fisio2';
    perform set_config('request.jwt.claims',office.claims,true);
    original:=public.reception(sid,'list','{}');
    item:=public.reception(sid,'create','{"name":"Prova S9","email":"tour-s9@example.test"}');
    item:=public.reception(sid,'assign',item||jsonb_build_object('therapist',first_pt.uid));
    item:=public.reception(sid,'invite',item);
    if item->>'alias' is null then raise exception 'Invite failed'; end if;

    select value into strict item from jsonb_array_elements(original->'cards')
      where value->>'email'='paziente1@example.test';
    card_id:=(item->>'id')::uuid;
    perform set_config('request.jwt.claims',first_pt.claims,true);
    plans:=public.read_plans(sid,card_id);
    reports:=public.sessions(sid,card_id);
    if jsonb_array_length(plans)<>1 or jsonb_array_length(reports)=0 then raise exception 'Missing baseline'; end if;
    perform set_config('request.jwt.claims',office.claims,true);
    item:=public.reception(sid,'assign',item||jsonb_build_object('therapist',second_pt.uid));
    if item->>'id' is distinct from card_id::text then raise exception 'Transfer failed'; end if;
    perform set_config('request.jwt.claims',first_pt.claims,true);
    if public.read_plans(sid,card_id)<>'[]' or public.sessions(sid,card_id)<>'[]'
       or exists(select from public.patient_cards where id=card_id)
      then raise exception 'Former access'; end if;
    perform set_config('request.jwt.claims',second_pt.claims,true);
    notice:=public.assignment_notices(sid,card_id)->0;
    if notice->>'review' is distinct from 'true' or public.read_plans(sid,card_id) is distinct from plans
       or public.sessions(sid,card_id) is distinct from reports then raise exception 'Review or history mismatch'; end if;
    perform public.assignment_notices(sid,card_id,notice->>'receipt');
    if public.assignment_notices(sid,card_id)<>'[]' then raise exception 'Unread notice'; end if;

    perform set_config('request.jwt.claims',office.claims,true);
    select value into strict item from jsonb_array_elements(original->'cards')
      where value->>'email'='paziente10@example.test' and (value->>'archived')::boolean;
    card_id:=(item->>'id')::uuid;
    item:=public.reception(sid,'reactivate',item||jsonb_build_object('therapist',second_pt.uid));
    if item->>'id' is distinct from card_id::text or not exists(
      select from jsonb_array_elements(public.reception(sid,'list','{}')->'cards') c
      where c->>'id'=card_id::text and c->>'therapist'=second_pt.uid::text
      and c->>'archived'='false' and c->>'active'='true')
      then raise exception 'Reactivation failed'; end if;
    perform set_config('request.jwt.claims',second_pt.claims,true);
    if public.read_plans(sid,card_id)#>>'{0,state}' is distinct from 'closed'
      then raise exception 'Closed program not preserved'; end if;
    raise notice '% invite, transfer, review, revocation and return OK',office.slug;
  end loop;
end $$;
rollback;
