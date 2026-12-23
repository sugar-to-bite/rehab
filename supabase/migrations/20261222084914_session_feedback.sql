create table rehab_private.feedback (
 plan uuid references rehab_private.rehab_plans on delete cascade,
 day date,
 vid uuid not null,
 interrupted boolean not null default false,
 sent timestamptz,
 history jsonb not null default '[]',
 primary key(plan,day),
 foreign key(vid,day) references rehab_private.plan_sessions on delete cascade
);
alter table rehab_private.feedback enable row level security;
revoke all on rehab_private.feedback from public,anon,authenticated;

create function rehab_private.stop_feedback() returns trigger language plpgsql set search_path='' as $$
begin
 update rehab_private.feedback set interrupted=true where plan=new.id and sent is null;
 return new;
end $$;
create trigger stop_feedback after update of state on rehab_private.rehab_plans
 for each row when (new.state <> 'open') execute function rehab_private.stop_feedback();

-- The last publication and lifecycle event on each Rome date define the denominator.
-- A started session pins its version even across subsequent publications.
create function rehab_private.calendar(pid uuid, today date) returns table(d date,version_key uuid)
language sql stable set search_path='' as $$
 with scheduled as (
 select s.session_date, v.id from rehab_private.plan_versions v
 join rehab_private.plan_sessions s on s.version_id=v.id
 where v.plan_id=pid and s.session_date<=today
 and v.published_at < ((s.session_date+1)::timestamp at time zone 'Europe/Rome')
 and not exists(select from rehab_private.plan_versions n where n.plan_id=pid and n.version>v.version
 and n.published_at < ((s.session_date+1)::timestamp at time zone 'Europe/Rome'))
 and coalesce((select action from rehab_private.plan_events e where e.plan_id=pid
 and action in ('pause','resume','close') and occurred_at < ((s.session_date+1)::timestamp at time zone 'Europe/Rome')
 order by e.id desc limit 1),'resume')='resume'
 ), pinned as (select day,vid from rehab_private.feedback where plan=pid)
 select coalesce(day,session_date),coalesce(vid,id) from scheduled full join pinned on day=session_date
$$;

create function rehab_private.sessions(studio uuid,card uuid,target uuid,scheduled date,version_key uuid,expected int,answers jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 today date := (now() at time zone 'Europe/Rome')::date;
 actor uuid:=auth.uid();
 f rehab_private.feedback;
 e jsonb;
 a jsonb;
 i int:=0;
 done boolean:=false;
begin
 if actor is null or not exists(select from public.practice_memberships m where m.user_id=actor
 and m.practice_id=studio and m.role::text=case when card is null then 'patient' else 'therapist' end)
 then raise insufficient_privilege; end if;
 if target is not null then
  perform 1 from rehab_private.rehab_plans p join public.patient_cards c on c.id=p.card_id
   where card is null and c.patient_id=actor and c.practice_id=studio and not c.archived and p.id=target for update of p;
  if not found then raise insufficient_privilege; end if;
  select * into f from rehab_private.feedback where plan=target and day=scheduled;
  if not found then
   if answers is not null or scheduled not between today-7 and today or not exists(
     select from rehab_private.calendar(target,today) k join rehab_private.rehab_plans p on p.id=target
     where p.state='open' and k.d=scheduled and k.version_key=$5)
   then raise exception 'stale'; end if;
   insert into rehab_private.feedback(plan,day,vid) values(target,scheduled,$5) returning * into f;
  end if;
  if f.vid is distinct from $5 then raise exception 'stale'; end if;
  if answers is not null and (f.history->-1->'data') is distinct from answers then
   if expected is distinct from jsonb_array_length(f.history) or f.sent<=now()-interval '24 hours'
    or (f.sent is null and scheduled<today-7) then raise exception 'stale'; end if;
   if exists(select from jsonb_each(answers) where key not in ('items','stopped') and jsonb_typeof(value)<>'string')
    or jsonb_typeof(answers->'items') is distinct from 'array' or length(answers::text)>100000
    or answers->'stopped' is distinct from to_jsonb(f.interrupted) then raise exception 'refresh'; end if;
   for e in select x.snapshot from rehab_private.session_exercises s join rehab_private.plan_exercises x using(version_id,position)
    where s.version_id=f.vid and s.session_date=scheduled order by s.position loop
    a:=answers->'items'->i;
    i:=i+1;
    if exists(select from jsonb_each(a) where jsonb_typeof(value)<>'string') then raise exception 'fields'; end if;
    if coalesce(a->>'status','') not in ('Completo','Parziale','Saltato') then raise exception 'status'; end if;
    if a->>'status'<>'Saltato' then
     done:=true;
     if coalesce(a->>'pain','') !~ '^([0-9]|10)$' or coalesce(a->>'effort','') !~ '^[1-5]$' then raise exception 'scale'; end if;
    end if;
    if a->>'status'<>'Completo' and (coalesce(a->>'reason','') not in ('Dolore','Difficoltà eccessiva','Stanchezza','Mancanza di tempo','Attrezzatura non disponibile','Istruzioni poco chiare','Altro')
      or (a->>'reason'='Altro' and nullif(trim(a->>'detail'),'') is null)) then raise exception 'reason'; end if;
    if a->>'status'='Parziale' and not exists(
      select from (select 1) dummy where not exists(
       select from unnest(array['sets','reps','seconds']) k where (e->>k)::int>0 and
       coalesce((a->>k)::int,0) not between 1 and (e->>k)::int)
       and exists(select from unnest(array['sets','reps','seconds']) k where (a->>k)::int < (e->>k)::int and (e->>k)::int>0))
    then raise exception 'quantity'; end if;
   end loop;
   if i<>jsonb_array_length(answers->'items') or (done and (coalesce(answers->>'after','') !~ '^([0-9]|10)$'
     or not coalesce((answers->>'performed')::date between scheduled and today,false))) then raise exception 'summary'; end if;
   update rehab_private.feedback set sent=coalesce(sent,now()),history=history||jsonb_build_object('at',now(),'data',answers)
    where plan=target and day=scheduled;
  end if;
 end if;
 return (select coalesce(jsonb_agg(jsonb_build_object(
 'plan',p.id,'day',k.d,'vid',v.id,'version',v.version,'objective',v.objective,'author',v.author,
 'changed',exists(select from rehab_private.plan_versions n where n.plan_id=p.id and n.published_at is not null and n.version>v.version),
 'restrictions',v.restrictions,'started',b.plan is not null,'stopped',coalesce(b.interrupted,false),
 'editable',case when b.sent is null then k.d>=today-7 else b.sent>now()-interval '24 hours' end,
 'history',coalesce(b.history,'[]'),'items',(select jsonb_agg(x.snapshot order by s.position)
 from rehab_private.session_exercises s join rehab_private.plan_exercises x using(version_id,position)
 where s.version_id=v.id and s.session_date=k.d)) order by k.d desc,p.id),'[]')
 from rehab_private.rehab_plans p join public.patient_cards c on c.id=p.card_id
 cross join lateral rehab_private.calendar(p.id,today) k
 join rehab_private.plan_versions v on v.id=k.version_key
 left join rehab_private.feedback b on b.plan=p.id and b.day=k.d
 where c.practice_id=studio and ((c.id=card and c.therapist_id=actor) or
 (card is null and c.patient_id=actor and not c.archived and (k.d>=today-7 or b.sent>now()-interval '24 hours')
 and (p.state='open' or b.plan is not null))));
end $$;

create function public.sessions(studio uuid,card uuid,target uuid default null,scheduled date default null,version_key uuid default null,expected int default null,answers jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
 select rehab_private.sessions($1,$2,$3,$4,$5,$6,$7)
$$;
revoke all on function public.sessions,rehab_private.sessions,rehab_private.calendar,rehab_private.stop_feedback from public,anon,authenticated;
grant execute on function public.sessions,rehab_private.sessions to authenticated;
