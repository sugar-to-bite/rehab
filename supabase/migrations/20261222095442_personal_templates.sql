-- Models are private to one membership. Versions are append-only.
create table rehab_private.templates (
 id uuid primary key default gen_random_uuid(),
 practice_id uuid not null,
 owner_id uuid not null,
 owner_role text generated always as ('therapist'::text) stored,
 archived boolean not null default false,
 revision uuid not null default gen_random_uuid(),
 foreign key (practice_id,owner_id,owner_role)
   references public.practice_memberships(practice_id,user_id,role) on delete cascade
);
create index templates_owner on rehab_private.templates(practice_id,owner_id);
create table rehab_private.template_versions (
 template_id uuid references rehab_private.templates on delete cascade,
 version integer check(version>0),
 name text not null check(length(btrim(name)) between 1 and 120),
 weeks integer not null check(weeks between 1 and 12),
 items jsonb not null,
 created timestamptz not null default now(),
 primary key(template_id,version)
);
-- Saving a draft replaces its UUID. The plan and version number remain stable.
create table rehab_private.template_sources (
 plan_id uuid references rehab_private.rehab_plans on delete cascade,
 plan_version int,
 template_id uuid not null,
 template_version int not null,
 primary key(plan_id,plan_version),
 foreign key(template_id,template_version) references rehab_private.template_versions on delete cascade
);
create index template_source_version on rehab_private.template_sources(template_id,template_version);
alter table rehab_private.templates enable row level security;
alter table rehab_private.template_versions enable row level security;
alter table rehab_private.template_sources enable row level security;
revoke all on rehab_private.templates,rehab_private.template_versions,rehab_private.template_sources from public,anon,authenticated;

create function rehab_private.keep_template_origin() returns trigger language plpgsql set search_path='' as $$
begin
 if exists(select from rehab_private.template_sources where plan_id=new.plan_id and plan_version=new.version)
 then new.origin:='template'; end if;
 return new;
end $$;
create trigger template_origin before insert on rehab_private.plan_versions
 for each row execute function rehab_private.keep_template_origin();

-- Only library text and relative days/numeric doses may cross patient boundaries.
create function rehab_private.template_items(studio uuid, weeks int, items jsonb)
returns jsonb language plpgsql set search_path='' as $$
declare
 item jsonb; e public.exercises; days int[]; result jsonb:='[]';
begin
 if weeks is null or weeks not between 1 and 12 or jsonb_typeof(items) is distinct from 'array'
    or jsonb_array_length(items) not between 1 and 40 or octet_length(items::text)>400000
 then raise exception 'invalid template'; end if;
 for item in select value from jsonb_array_elements(items) loop
   select * into e from public.exercises where practice_id=studio and therapist_id=auth.uid()
    and id=(item->>'id')::uuid for share;
   if not found then raise exception 'exercise missing'; end if;
   if coalesce((item->>'sets')::int,0) not between 1 and 999
      or coalesce((item->>'reps')::int,-1) not between 0 and 9999
      or coalesce((item->>'seconds')::int,-1) not between 0 and 86400
      or coalesce((item->>'rest')::int,-1) not between 0 and 86400
      or ((item->>'reps')::int=0 and (item->>'seconds')::int=0)
      or jsonb_typeof(item->'days') is distinct from 'array'
   then raise exception 'invalid dose'; end if;
   select array_agg(distinct value::int order by value::int) into days from jsonb_array_elements_text(item->'days');
   if days is null or array_position(days,null) is not null or days[1]<0 or days[cardinality(days)]>=weeks*7
      or cardinality(days)<>jsonb_array_length(item->'days') then raise exception 'invalid days'; end if;
   result:=result||jsonb_build_object('id',e.id,'name',e.name,'instructions',e.instructions,
     'description',e.description,'variants',e.variants,'equipment',e.equipment,'region',e.region,'video',e.video,
     'sets',(item->>'sets')::int,'reps',(item->>'reps')::int,'seconds',(item->>'seconds')::int,
     'rest',(item->>'rest')::int,'days',days,'load','','notes','');
 end loop;
 return result;
end $$;

create function rehab_private.personal_templates(studio uuid,operation text,body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 model rehab_private.templates;
 v rehab_private.template_versions;
 source rehab_private.plan_versions;
 dest rehab_private.rehab_plans;
 items jsonb; duration int; next_revision uuid; entry jsonb; choice jsonb; idx int:=0;
begin
 if actor is null or not exists(select from public.practice_memberships
  where practice_id=studio and user_id=actor and role='therapist') then raise insufficient_privilege; end if;
 if operation='list' then
   return jsonb_build_object('models',coalesce((
     select jsonb_agg(jsonb_build_object('id',m.id,'revision',m.revision,'archived',m.archived,
       'versions',(select jsonb_agg(to_jsonb(tv) order by tv.version desc)
         from rehab_private.template_versions tv where tv.template_id=m.id)) order by m.id)
     from rehab_private.templates m where m.owner_id=actor and m.practice_id=studio),'[]'),
     'origins',coalesce((select jsonb_object_agg(pv.id,jsonb_build_object('name',tv.name,'version',tv.version))
       from rehab_private.template_sources s join rehab_private.template_versions tv
         on tv.template_id=s.template_id and tv.version=s.template_version
       join rehab_private.plan_versions pv on pv.plan_id=s.plan_id and pv.version=s.plan_version
       join rehab_private.rehab_plans p on p.id=pv.plan_id join public.patient_cards c on c.id=p.card_id
       where c.practice_id=studio and c.therapist_id=actor and c.id=(body->>'card')::uuid),'{}'));
 end if;
 if operation in ('create','from_plan') then
   insert into rehab_private.templates(practice_id,owner_id) values(studio,actor) returning * into model;
 else
   select * into model from rehab_private.templates where id=(body->>'id')::uuid
     and practice_id=studio and owner_id=actor for update;
   if not found then raise insufficient_privilege; end if;
   if model.revision is distinct from (body->>'revision')::uuid then raise exception 'stale'; end if;
   if operation in ('archive','restore') then
     update rehab_private.templates set archived=operation='archive',revision=gen_random_uuid() where id=model.id;
     return to_jsonb(model.id);
   end if;
   if model.archived then raise exception 'archived'; end if;
   select * into strict v from rehab_private.template_versions where template_id=model.id order by version desc limit 1;
 end if;

 if operation='apply' then
   perform 1 from public.patient_cards where id=(body->>'card')::uuid and practice_id=studio
     and therapist_id=actor and not archived for update;
   if not found then raise insufficient_privilege; end if;
   select * into dest from rehab_private.rehab_plans where card_id=(body->>'card')::uuid and state<>'closed' for update;
   if dest.state='paused' or exists(select from rehab_private.plan_versions where plan_id=dest.id and published_at is null)
     then raise exception 'draft conflict'; end if;
   if dest.id is not null and body->'confirmRevision' is distinct from 'true'::jsonb then raise exception 'confirm revision'; end if;
   -- Accept replacements only for missing exercises, retaining the relative schedule.
   items:='[]';
   for entry in select value from jsonb_array_elements(v.items) loop
     choice:=body->'choices'->idx;
     idx:=idx+1;
     if not exists(select from public.exercises where id=(entry->>'id')::uuid and practice_id=studio and therapist_id=actor) then
       if choice='"remove"'::jsonb then continue; end if;
       if jsonb_typeof(choice) is distinct from 'string' then raise exception 'exercise missing'; end if;
       entry:=entry||jsonb_build_object('id',choice);
     end if;
     items:=items||entry;
   end loop;
   items:=rehab_private.template_items(studio,v.weeks,items);
   if items is distinct from body->'preview' then raise exception 'library changed'; end if;
   if items<>v.items and body->'confirmChanges' is distinct from 'true'::jsonb then raise exception 'confirm changes'; end if;
   next_revision:=rehab_private.write_plan(studio,(body->>'card')::uuid,(body->>'expected')::uuid,'save',
     jsonb_build_object('objective',body->>'objective','starts',body->>'starts','weeks',v.weeks,
       'phase','','restrictions','','items',items),false);
   select pv.* into strict source from rehab_private.plan_versions pv join rehab_private.rehab_plans p on p.id=pv.plan_id
     where p.revision=next_revision and pv.published_at is null;
   insert into rehab_private.template_sources values(source.plan_id,source.version,model.id,v.version);
   update rehab_private.plan_versions set origin='template' where id=source.id;
   return to_jsonb(next_revision);
 elsif operation='from_plan' then
   select pv.* into source from rehab_private.plan_versions pv join rehab_private.rehab_plans p on p.id=pv.plan_id
     join public.patient_cards c on c.id=p.card_id where pv.id=(body->>'source')::uuid and pv.published_at is not null
     and c.practice_id=studio and c.therapist_id=actor and not c.archived;
   if not found then raise insufficient_privilege; end if;
   duration:=source.weeks;
   items:=rehab_private.plan_document(source)->'items';
 elsif operation in ('create','edit') then
   duration:=(body->>'weeks')::int;
   items:=body->'items';
 else raise exception 'invalid operation'; end if;
 items:=rehab_private.template_items(studio,duration,items);
 insert into rehab_private.template_versions(template_id,version,name,weeks,items)
   values(model.id,coalesce(v.version,0)+1,btrim(body->>'name'),duration,items);
 update rehab_private.templates set revision=gen_random_uuid() where id=model.id;
 return to_jsonb(model.id);
end $$;

create function public.personal_templates(studio uuid,operation text,body jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select rehab_private.personal_templates($1,$2,$3)
$$;
revoke all on function rehab_private.keep_template_origin,rehab_private.template_items,
 rehab_private.personal_templates,public.personal_templates from public,anon,authenticated;
grant execute on function rehab_private.personal_templates,public.personal_templates to authenticated;
notify pgrst,'reload schema';
