begin;
create temp table actors as
select p.id studio,p.slug,split_part(a.email,'@',1) login,a.user_id,
  jsonb_build_object('sub',a.user_id,'session_id',
    (select id from auth.sessions s where s.user_id=a.user_id order by created_at desc limit 1))::text claims
from public.clinic_accounts a join public.practices p on p.id=a.practice_id
where split_part(a.email,'@',1) in ('admin','segreteria','fisio1','paziente1');
grant select on actors to authenticated;
set local role authenticated;
do $$
declare
  actor actors;
  token uuid;
  updated uuid;
begin
  if (select count(*) from actors)<>8 then raise exception 'Missing profiles'; end if;
  for actor in select * from actors loop
    perform set_config('request.jwt.claims',actor.claims,true);
    if not rehab_private.live_session() then raise exception 'Missing login % %',actor.slug,actor.login; end if;
    select revision into strict token from public.practice_contacts where practice_id=actor.studio;
    if exists(select from public.practice_contacts where practice_id<>actor.studio)
      then raise exception 'Foreign read'; end if;
    update public.practice_contacts set hours='Unexpected' where practice_id<>actor.studio;
    if found then raise exception 'Foreign write'; end if;
    update public.practice_contacts set hours='Prova' where practice_id=actor.studio returning revision into updated;
    if actor.login='admin' then
      if updated is null or updated=token then raise exception 'Admin edit'; end if;
      update public.practice_contacts set hours='Obsolete' where revision=token;
      if found then raise exception 'Stale update'; end if;
      begin
        update public.practice_contacts set website='http://invalid.example.test' where practice_id=actor.studio;
        raise exception 'Invalid website';
      exception when check_violation then null; end;
      begin
        update public.practice_contacts set practice_id=actor.studio;
        raise exception 'Identity editable';
      exception when insufficient_privilege then null; end;
    elsif updated is not null then raise exception 'Unauthorized edit %',actor.login; end if;
    begin
      perform public.initial_contacts(actor.studio,actor.slug);
      raise exception 'Operator function allowed';
    exception when insufficient_privilege then null; end;
  end loop;
end $$;
reset role;
update public.practice_memberships set suspended=true where user_id in
  (select user_id from actors where slug='aurora' and login='admin');
set local role authenticated;
do $$
begin
  perform set_config('request.jwt.claims',(select claims from actors where slug='aurora' and login='admin'),true);
  if exists(select from public.practice_contacts) then raise exception 'Suspended read'; end if;
  update public.practice_contacts set hours='Suspended';
  if found then raise exception 'Suspended edit'; end if;
end $$;
rollback;
