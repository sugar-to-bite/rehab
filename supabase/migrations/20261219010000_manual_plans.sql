-- Le note non entrano mai nella rappresentazione pubblicata.
create table public.clinical_assessments (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.patient_cards on delete cascade,
  recorded_at timestamptz not null default now(),
  summary text not null check(length(btrim(summary)) between 1 and 3000),
  notes text not null default '' check(length(notes)<=4000)
);
create index assessments_by_card on public.clinical_assessments(card_id, recorded_at desc);
alter table public.clinical_assessments enable row level security;
revoke all on public.clinical_assessments from public, anon, authenticated;
grant select, insert(card_id,summary,notes) on public.clinical_assessments to authenticated;
create policy read_assessments on public.clinical_assessments for select to authenticated
 using (card_id in (select id from public.patient_cards where therapist_id=(select auth.uid())));
create policy add_assessment on public.clinical_assessments for insert to authenticated
 with check (card_id in (select id from public.patient_cards where therapist_id=(select auth.uid()) and not archived));

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  practice_id uuid not null,
  therapist_id uuid not null default auth.uid(),
  therapist_role text generated always as ('therapist'::text) stored,
  name text not null check (length(btrim(name)) between 1 and 120),
  description text not null default '',
  region text not null default '',
  instructions text not null check(length(btrim(instructions)) between 1 and 2000),
  equipment text not null default '',
  variants text not null default '',
  video text not null default '' check (video='' or video ~ '^https://[^[:space:]]+$'),
  check (length(description || region || equipment || variants || video)<=5000),
  foreign key (practice_id,therapist_id,therapist_role)
    references public.practice_memberships(practice_id,user_id,role) on delete cascade
);
create index exercises_by_owner on public.exercises(therapist_id,practice_id);
alter table public.exercises enable row level security;
revoke all on public.exercises from public,anon,authenticated;
grant select, insert(practice_id,name,description,region,instructions,equipment,variants,video),
 update(name,description,region,instructions,equipment,variants,video) on public.exercises to authenticated;
create policy own_exercises on public.exercises for all to authenticated
 using (therapist_id=(select auth.uid()))
 with check (therapist_id=(select auth.uid()) and practice_id in
   (select practice_id from public.practice_memberships where user_id=(select auth.uid()) and role='therapist'));

-- Accesso ai contenuti dei piani solo tramite le funzioni con verifica dell'identità.
create table rehab_private.rehab_plans (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.patient_cards on delete cascade,
  state text not null default 'open' check(state in ('open','paused','closed')),
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create unique index one_current_plan on rehab_private.rehab_plans(card_id) where state<>'closed';
create index plans_by_card on rehab_private.rehab_plans(card_id,created_at desc);

create table rehab_private.plan_versions (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references rehab_private.rehab_plans on delete cascade,
  origin text not null default 'manual' check(origin in ('manual','template','protocol')),
  version integer not null check(version>0),
  published_at timestamptz,
  author text not null,
  objective text not null check(length(btrim(objective)) between 1 and 500),
  phase text not null check(length(phase)<=120),
  restrictions text not null check(length(restrictions)<=2000),
  starts date not null check(starts between date '1900-01-01' and date '9998-12-31'),
  weeks integer not null check(weeks between 1 and 12),
  unique(plan_id,version)
);
create table rehab_private.plan_exercises (
  version_id uuid references rehab_private.plan_versions on delete cascade,
  position integer,
  snapshot jsonb not null,
  primary key(version_id,position)
);
create table rehab_private.plan_sessions (
  version_id uuid references rehab_private.plan_versions on delete cascade,
  session_date date,
  primary key(version_id,session_date)
);
create table rehab_private.session_exercises (
  version_id uuid,
  session_date date,
  position integer,
  primary key(version_id,session_date,position),
  foreign key(version_id,session_date) references rehab_private.plan_sessions on delete cascade,
  foreign key(version_id,position) references rehab_private.plan_exercises on delete cascade
);
create index session_by_exercise on rehab_private.session_exercises(version_id,position);
create table rehab_private.plan_events (
  id bigint generated always as identity primary key,
  plan_id uuid not null references rehab_private.rehab_plans on delete cascade,
  version integer,
  actor uuid not null,
  author text not null,
  action text not null,
  occurred_at timestamptz not null default now()
);
create index events_by_plan on rehab_private.plan_events(plan_id,id desc);

do $$
declare t text;
begin
  foreach t in array array['rehab_plans','plan_versions','plan_exercises','plan_sessions','session_exercises','plan_events'] loop
    execute format('alter table rehab_private.%I enable row level security',t);
    execute format('revoke all on rehab_private.%I from public,anon,authenticated',t);
  end loop;
end $$;

-- La revisione attesa evita di pubblicare una bozza obsoleta da una seconda finestra.
create function rehab_private.write_plan(studio uuid, card uuid, expected uuid, operation text, body jsonb, approved boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  owner_name text;
  owner_card public.patient_cards%rowtype;
  plan rehab_private.rehab_plans%rowtype;
  v rehab_private.plan_versions%rowtype;
  item jsonb;
  day_index integer;
  pos integer := 0;
  publishing boolean := operation='publish';
  new_revision uuid := gen_random_uuid();
  action_name text;
begin
  select * into owner_card from public.patient_cards
    where id=card and practice_id=studio and therapist_id=actor and not archived for update;
  if not found then raise exception 'forbidden' using errcode='42501'; end if;
  select coalesce(nullif(left(btrim(raw_user_meta_data->>'full_name'),100),''),'Fisioterapista '||left(actor::text,8))
    into owner_name from auth.users where id=actor;
  select * into plan from rehab_private.rehab_plans where card_id=card and state<>'closed' for update;
  if plan.revision is distinct from expected then raise exception 'stale'; end if;

  if operation in ('pause','resume','close') then
    select * into v from rehab_private.plan_versions where plan_id=plan.id and published_at is not null
      order by version desc limit 1;
    if not found or (operation='pause' and plan.state<>'open') or (operation='resume' and plan.state<>'paused')
      then raise exception 'invalid transition'; end if;
    update rehab_private.rehab_plans set state=case operation when 'pause' then 'paused'
      when 'resume' then 'open' else 'closed' end where id=plan.id;
    action_name:=operation;
  elsif operation in ('save','publish') then
    if plan.state='paused' then raise exception 'paused'; end if;
    if publishing and (approved is not true or owner_card.patient_id is null) then raise exception 'approval required'; end if;
    if body is null or octet_length(body::text)>400000 or jsonb_typeof(body->'items') is distinct from 'array'
       or jsonb_array_length(body->'items')>40 then raise exception 'invalid plan'; end if;
    if plan.id is null then
      insert into rehab_private.rehab_plans(card_id) values(card) returning * into plan;
    end if;
    select coalesce(max(version),0)+1 into v.version from rehab_private.plan_versions
      where plan_id=plan.id and published_at is not null;
    -- Solo la bozza può essere sostituita. Le versioni pubblicate non vengono aggiornate.
    delete from rehab_private.plan_versions where plan_id=plan.id and published_at is null;
    insert into rehab_private.plan_versions(plan_id,version,published_at,author,objective,phase,restrictions,starts,weeks)
      values(plan.id,v.version,case when publishing then now() end,owner_name,btrim(body->>'objective'),
        body->>'phase',body->>'restrictions',(body->>'starts')::date,(body->>'weeks')::int)
      returning * into v;
    if publishing and (length(btrim(v.phase))=0 or jsonb_array_length(body->'items')=0)
      then raise exception 'incomplete'; end if;
    for item in select value from jsonb_array_elements(body->'items') loop
      pos:=pos+1;
      if not exists (select 1 from public.exercises where id=(item->>'id')::uuid and practice_id=studio and therapist_id=actor)
        then raise exception 'exercise denied' using errcode='42501'; end if;
      if coalesce(length(btrim(item->>'name')),0)=0 or coalesce(length(btrim(item->>'instructions')),0)=0
        or coalesce(item->>'video','') !~ '^(https://[^[:space:]]+)?$'
        or coalesce((item->>'sets')::int,0) not between 1 and 999
        or coalesce((item->>'rest')::int,-1) not between 0 and 86400
        or coalesce((item->>'reps')::int,0) not between 0 and 9999
        or coalesce((item->>'seconds')::int,0) not between 0 and 86400
        or (coalesce((item->>'reps')::int,0)=0 and coalesce((item->>'seconds')::int,0)=0)
        or jsonb_typeof(item->'days') is distinct from 'array'
        or (publishing and jsonb_array_length(item->'days')=0) then raise exception 'invalid exercise'; end if;
      insert into rehab_private.plan_exercises values(v.id,pos,jsonb_build_object(
        'id',item->>'id','name',item->>'name','instructions',item->>'instructions',
        'description',item->>'description','region',item->>'region','equipment',item->>'equipment',
        'variants',item->>'variants','video',item->>'video','sets',(item->>'sets')::int,
        'reps',coalesce((item->>'reps')::int,0),'seconds',coalesce((item->>'seconds')::int,0),
        'rest',(item->>'rest')::int,'load',item->>'load','notes',item->>'notes'));
      for day_index in select value::int from jsonb_array_elements_text(item->'days') loop
        if day_index not between 0 and v.weeks*7-1 then raise exception 'invalid date'; end if;
        insert into rehab_private.plan_sessions values(v.id,v.starts+day_index) on conflict do nothing;
        insert into rehab_private.session_exercises values(v.id,v.starts+day_index,pos);
      end loop;
    end loop;
    insert into rehab_private.plan_events(plan_id,version,actor,author,action)
      values(plan.id,v.version,actor,owner_name,case when expected is null then 'create' when v.version>1 then 'revise' else 'edit' end);
    if publishing then
      insert into rehab_private.plan_events(plan_id,version,actor,author,action) values(plan.id,v.version,actor,owner_name,'approve');
    end if;
    action_name:=operation;
  else raise exception 'unknown operation'; end if;
  update rehab_private.rehab_plans set revision=new_revision where id=plan.id;
  insert into rehab_private.plan_events(plan_id,version,actor,author,action) values(plan.id,v.version,actor,owner_name,action_name);
  return new_revision;
end $$;

create function rehab_private.plan_document(v rehab_private.plan_versions)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('id',v.id,'version',v.version,'published',v.published_at,'author',v.author,
    'phase',v.phase,'objective',v.objective,'restrictions',v.restrictions,'starts',v.starts,'weeks',v.weeks,
    'items',coalesce((select jsonb_agg(e.snapshot || jsonb_build_object('days',coalesce((
      select jsonb_agg(s.session_date-v.starts order by s.session_date)
      from rehab_private.session_exercises s where s.version_id=e.version_id and s.position=e.position
    ),'[]'::jsonb)) order by e.position) from rehab_private.plan_exercises e where e.version_id=v.id),'[]'::jsonb))
$$;
revoke all on function rehab_private.plan_document(rehab_private.plan_versions) from public,anon,authenticated;

create function rehab_private.read_plans(studio uuid, card uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(
    case when card is not null then jsonb_build_object(
      'id',p.id,'state',p.state,'revision',p.revision,
      'versions',(select jsonb_agg(rehab_private.plan_document(v) order by v.version desc)
        from rehab_private.plan_versions v where v.plan_id=p.id),
      'events',(select jsonb_agg(jsonb_build_object('action',e.action,'version',e.version,
         'author',e.author,'at',e.occurred_at) order by e.id desc) from rehab_private.plan_events e where e.plan_id=p.id))
    else jsonb_build_object('id',p.id,'state',p.state,'current',case when p.state='open' then
      (select rehab_private.plan_document(v) from rehab_private.plan_versions v
        where v.plan_id=p.id and v.published_at is not null order by v.version desc limit 1) end)
    end order by p.created_at desc),'[]'::jsonb)
  from rehab_private.rehab_plans p join public.patient_cards c on c.id=p.card_id
  where c.practice_id=studio and (
    (card is not null and c.id=card and c.therapist_id=auth.uid())
    or (card is null and c.patient_id=auth.uid() and p.state<>'closed'
      and exists(select 1 from rehab_private.plan_versions v where v.plan_id=p.id and v.published_at is not null))
  )
$$;

create function public.read_plans(studio uuid, card uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
  select rehab_private.read_plans(studio,card)
$$;
create function public.write_plan(studio uuid, card uuid, expected uuid, operation text, body jsonb, approved boolean)
returns uuid language sql security invoker set search_path='' as $$
  select rehab_private.write_plan(studio,card,expected,operation,body,approved)
$$;
revoke all on function public.read_plans(uuid,uuid),rehab_private.read_plans(uuid,uuid),
 public.write_plan(uuid,uuid,uuid,text,jsonb,boolean),rehab_private.write_plan(uuid,uuid,uuid,text,jsonb,boolean)
 from public,anon,authenticated;
grant execute on function public.read_plans(uuid,uuid),rehab_private.read_plans(uuid,uuid),
 public.write_plan(uuid,uuid,uuid,text,jsonb,boolean),rehab_private.write_plan(uuid,uuid,uuid,text,jsonb,boolean)
 to authenticated;
