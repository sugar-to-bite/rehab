-- No Auth mail is sent by this transaction. Exercise both invalidation paths.
begin;
create temp table invite_actor as
  select a.practice_id studio, jsonb_build_object('sub',a.user_id,'session_id',
    (select id from auth.sessions s where s.user_id=a.user_id order by created_at desc limit 1))::text claims
  from public.clinic_accounts a join public.practices p on p.id=a.practice_id
  where p.slug='aurora' and a.email='segreteria@example.test';
grant select on invite_actor to authenticated;
create temp table issued_aliases(id uuid, alias text);
grant insert on issued_aliases to authenticated;
set local role authenticated;
do $$
declare
  sid uuid := (select studio from invite_actor);
  recipient uuid;
  mode text;
  item jsonb;
  issued jsonb;
  reset_card jsonb;
begin
  perform set_config('request.jwt.claims',(select claims from invite_actor),true);
  recipient:=(public.reception(sid,'list','{}')#>>'{therapists,0,id}')::uuid;
  foreach mode in array array['cancel','failed'] loop
    item:=public.reception(sid,'create',jsonb_build_object('name','Verifica invito',
      'email','verify-'||mode||'@example.test'));
    item:=public.reception(sid,'assign',item||jsonb_build_object('therapist',recipient));
    issued:=public.reception(sid,'invite',item);
    if issued->>'alias' is null then raise exception 'Missing invitation'; end if;
    insert into issued_aliases values ((issued->>'id')::uuid,issued->>'alias');
    reset_card:=public.reception(sid,mode,issued);
    if reset_card ? 'error' then raise exception 'Invalidation failed'; end if;
    if public.reception(sid,'invite',reset_card)->>'error' is distinct from 'wait'
      then raise exception 'Cooldown bypassed'; end if;
    if public.reception(sid,'cancel',issued)->>'error' is distinct from 'stale'
      then raise exception 'Stale cancellation'; end if;
    if exists(select from jsonb_array_elements(public.reception(sid,'list','{}')->'cards')
      where value->>'id'=issued->>'id' and (value->>'expires' is not null or value->>'retry_at' is null))
      then raise exception 'Incorrect deadline'; end if;
  end loop;
end $$;
reset role;
do $$
begin
  if has_function_privilege('anon','public.registration_allowed(text,text)','execute')
    then raise exception 'Legacy registration active'; end if;
  if exists(select from issued_aliases i join public.clinic_accounts a on a.alias=i.alias)
    then raise exception 'Cancelled alias still linked'; end if;
  if (select count(*) from public.patient_cards c join public.clinic_accounts a using(practice_id,email)
    where c.practice_id=(select studio from invite_actor)
      and c.email in ('verify-cancel@example.test','verify-failed@example.test')
      and c.patient_id is null and a.user_id is null and c.invite_hash is null and c.expires_at is null
      and c.therapist_id is not null)<>2 then raise exception 'Invalid cancellation state'; end if;
end $$;
rollback;
