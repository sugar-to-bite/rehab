import { metrics, percent } from "../app/area/plans/session-metrics.ts";
import assert from "node:assert/strict";
import { URL } from "node:url";
import console from "node:console";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const id = n => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const [a,b,t,u,p,q,r,other] = Array.from({length:8}, (_,i) => id(i+1));
const sql = query => db.exec(query);
const count = async table => (await db.query("select count(*)::int as n from public." + table)).rows[0].n;

try {
  // Emula soltanto identità e ruoli Supabase. Vincoli e policy sono quelli della migrazione.
  await sql(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select current_setting('request.jwt.claim.sub', true)::uuid $$;
    grant usage on schema auth to authenticated;
    insert into auth.users values ('${t}'), ('${u}'), ('${p}'), ('${q}'), ('${r}'), ('${other}');
  `);
  await sql(await readFile(new URL("../supabase/migrations/20261217204503_practices.sql", import.meta.url), "utf8"));
  await sql(`
    insert into practices values ('${a}','A'), ('${b}','B');
    insert into practice_memberships values
      ('${a}','${t}','therapist'), ('${a}','${u}','therapist'),
      ('${a}','${p}','patient'), ('${a}','${q}','patient'),
      ('${b}','${t}','patient'), ('${b}','${r}','therapist');
    insert into care_assignments (practice_id,therapist_id,patient_id) values
      ('${a}','${t}','${p}'), ('${a}','${u}','${q}'), ('${a}','${u}','${p}'), ('${b}','${r}','${t}');
  `);
  for (const [therapist,patient] of [[r,p],[p,q],[u,t]]) {
    await assert.rejects(sql(`insert into care_assignments(practice_id,therapist_id,patient_id)
      values ('${a}','${therapist}','${patient}')`), {code:"23503"});
  }
  await sql("set role anon");
  for (const table of ["practices","practice_memberships","care_assignments"]) {
    await assert.rejects(count(table), {code:"42501"});
  }
  await sql("reset role; set role authenticated");
  for (const [user, studios, links] of [
    [t,[a,b],2], [u,[a],2], [p,[a],2], [q,[a],1], [r,[b],1], [other,[],0]
  ]) {
    await sql(`set request.jwt.claim.sub = '${user}'`);
    assert.deepEqual((await db.query("select id from practices order by id")).rows.map(row=>row.id), studios);
    assert.equal(await count("practice_memberships"), studios.length);
    assert.equal(await count("care_assignments"), links);
    assert.equal(await count(`care_assignments where '${user}' not in (therapist_id,patient_id)`),0);
    await assert.rejects(sql("update practice_memberships set role='therapist'"), {code:"42501"});
    await assert.rejects(sql("delete from care_assignments"), {code:"42501"});
    await assert.rejects(sql("insert into practices(name) values ('X')"), {code:"42501"});
  }
  await sql(`reset role;
    alter table auth.users add column email text, add column email_confirmed_at timestamptz;
    update auth.users set email=id::text || '@example.test', email_confirmed_at=now();`);
  await sql(await readFile(new URL("../supabase/migrations/20261217215137_patient_directory.sql", import.meta.url), "utf8"));
  await sql(await readFile(new URL("../supabase/migrations/20261217215143_invite_registration.sql", import.meta.url), "utf8"));
  await sql("alter table auth.users add column raw_user_meta_data jsonb");
  await sql(await readFile(new URL("../supabase/migrations/20261219010000_manual_plans.sql", import.meta.url), "utf8"));
  const asUser = async user => sql(`reset role; set role authenticated; set request.jwt.claim.sub = '${user}'`);
  const scalar = async query => (await db.query(query)).rows[0].value;
  await sql("set role anon");
  await assert.rejects(sql("select public.accept_invite('x')"), {code:"42501"});
  await asUser(t);
  assert.equal(await scalar("select count(id)::int value from patient_cards"),1);
  await assert.rejects(sql("select invite_hash from patient_cards"), {code:"42501"});
  await assert.rejects(sql("update patient_cards set archived=true"), {code:"42501"});
  const create = `select manage_card('${a}','create',null,'Test','${other}@example.test')`;
  await sql(create);
  await assert.rejects(sql(create), {code:"23505"});
  const card = await scalar("select id value from patient_cards where patient_id is null");
  const invite = () => scalar(`select manage_card('${a}','invite','${card}',null,null) value`);
  const accept = secret => scalar(`select accept_invite('${secret}') value`);
  const old = await invite();
  const expired = await invite();
  await asUser(u);
  assert.equal(await scalar(`select count(id)::int value from patient_cards where id='${card}'`),0);
  await assert.rejects(invite(), {code:"P0001"});
  await asUser(other);
  await assert.rejects(sql(create), {code:"42501"});
  assert.equal(await accept(old), null);
  await sql(`reset role; update patient_cards set expires_at=now()-interval '1 day' where id='${card}'`);
  await asUser(other);
  assert.equal(await accept(expired),null);
  await asUser(t);
  const valid = await invite();
  await sql("reset role; set role anon");
  assert.equal(await scalar(`select registration_allowed('${valid}','${other}@example.test') value`),true);
  assert.equal(await scalar(`select registration_allowed('${valid}','${q}@example.test') value`),false);
  await asUser(q);
  assert.equal(await accept(valid), null);
  await asUser(other);
  assert.equal(await accept(valid),a);
  assert.equal(await accept(valid),null);
  assert.equal(await scalar("select role value from practice_memberships"),"patient");
  assert.equal(await scalar("select count(id)::int value from patient_cards"),0);
  await asUser(t);
  const target = await scalar(`select id value from patient_cards where patient_id='${p}'`);
  const ex = await scalar(`insert into exercises(practice_id,name,instructions) values('${a}','Test','Originale') returning id value`);
  await sql(`insert into clinical_assessments(card_id,summary,notes) values('${target}','Test','Privato')`);
  await sql("reset role");
  await sql(await readFile(new URL("../supabase/migrations/20261222084914_session_feedback.sql", import.meta.url), "utf8"));
  await sql(await readFile(new URL("../supabase/migrations/20261222095442_personal_templates.sql", import.meta.url), "utf8"));
  await sql(`
    create table auth.sessions(id uuid primary key,user_id uuid);
    insert into auth.sessions select id,id from auth.users;
    create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('session_id',auth.uid()) $$;
  `);
  await sql(await readFile(new URL("../supabase/migrations/20261222103837_studio_access.sql", import.meta.url), "utf8"));
  await sql(await readFile(new URL("../supabase/migrations/20261222145053_staff_mail_limit.sql", import.meta.url), "utf8"));
  await asUser(t);
  const today = await scalar("select (now() at time zone 'Europe/Rome')::date::text value");
  const body = JSON.stringify({objective:"Test",phase:"A",starts:today,weeks:2,restrictions:"",
    items:[{id:ex,name:"Test",instructions:"Originale",sets:2,reps:5,rest:10,days:[0,7]}]});
  const write = (expected,op,approve=false) => scalar(`select write_plan('${a}','${target}',${expected?"'"+expected+"'":"null"},'${op}','${body}',${approve}) value`);
  const read = (owner=false) => scalar(`select read_plans('${a}',${owner?"'"+target+"'":"null"}) value`);
  const draft = await write(null,"save");
  await asUser(u);
  const foreign = await scalar(`insert into exercises(practice_id,name,instructions) values('${a}','Altro','Riservato') returning id value`);
  assert.equal(await scalar(`select count(*)::int value from exercises where id='${ex}'`),0);
  await asUser(t);
  await assert.rejects(scalar(`select write_plan('${a}','${target}','${draft}','save','${body.replace(ex,foreign)}',false) value`),{code:"42501"});
  await assert.rejects(scalar(`select write_plan('${a}','${target}','${draft}','publish','${body.replace("[0,7]","[14]")}',true) value`),/invalid date/);
  await assert.rejects(sql("select * from rehab_private.plan_versions"),{code:"42501"});
  await assert.rejects(write(null,"save"),/stale/);
  await assert.rejects(write(draft,"publish"),/approval required/);
  await asUser(p);
  assert.deepEqual(await read(),[]);
  await asUser(t);
  const live = await write(draft,"publish",true);
  await sql("update exercises set instructions='Modificato'");
  for(const uid of [u,p,q]){
    await asUser(uid);
    assert.deepEqual(await read(true),[]);
    await assert.rejects(write(live,"pause"),{code:"42501"});
    assert.equal(await scalar(`select count(*)::int value from exercises where id='${ex}'`),0);
    assert.equal(await count("clinical_assessments"),0);
    await assert.rejects(sql(`insert into clinical_assessments(card_id,summary) values('${target}','X')`),{code:"42501"});
    if(uid!==p) assert.deepEqual(await read(),[]);
    else {
      const [visible]=await read();
      assert.equal(visible.current.items[0].instructions,"Originale");
      assert.deepEqual(visible.current.items[0].days,[0,7]);
      assert.equal(visible.events,undefined);
    }
  }
  await asUser(p);
  const sessions = (card="null",args="") => scalar(`select sessions('${a}',${card}${args}) value`);
  const [day] = await sessions();
  const key = `,'${day.plan}','${today}','${day.vid}'`;
  assert.equal((await sessions("null",key))[0].started,true);
  const answer = {performed:today,after:"4",stopped:false,items:[{status:"Parziale",sets:"1",reps:"5",pain:"0",effort:"2"}]};
  const submit = (n=0) => sessions("null",key+`,${n},'${JSON.stringify(answer)}'`);
  await assert.rejects(submit(),/reason/);
  answer.items[0].reason="Dolore";
  await submit();
  assert.equal((await submit())[0].history.length,1);
  answer.after="5";
  await assert.rejects(submit(),/stale/);
  assert.equal((await submit(1))[0].history.length,2);
  for(const uid of [q,u]){
    await asUser(uid);
    assert.deepEqual(await sessions(uid===u ? `'${target}'` : "null"),[]);
    await assert.rejects(submit(),{code:"42501"});
  }
  await asUser(t);
  assert.equal((await sessions(`'${target}'`))[0].history[0].data.after,"4");
  await sql("begin");
  await sql("reset role; update rehab_private.feedback set sent=now()-interval '25 hours'");
  await asUser(p);
  answer.after="6";
  await assert.rejects(submit(2),/stale/);
  await sql("rollback");
  await sql("begin; reset role; update rehab_private.feedback set sent=null, history='[]'");
  await asUser(t);
  const paused = await write(live,"pause");
  await asUser(p);
  assert.equal((await sessions())[0].stopped,true);
  answer.stopped=true;
  assert.equal((await submit())[0].history.length,1);
  await asUser(t);
  await write(paused,"close");
  assert.equal((await sessions(`'${target}'`))[0].stopped,true);
  await sql("rollback");
  await sql("begin; reset role; delete from rehab_private.feedback");
  await asUser(t);
  await write(live,"pause");
  await asUser(p);
  assert.deepEqual(await sessions(),[]);
  await sql("rollback");
  await asUser(t);
  // Backdate only this transaction's fixture to test the seven-day boundary.
  await sql(`begin; reset role;
    delete from rehab_private.feedback;
    update rehab_private.plan_versions set published_at=now()-interval '10 days' where id='${day.vid}';
    insert into rehab_private.plan_sessions select '${day.vid}','${today}'::date-n from generate_series(7,8) n;
    insert into rehab_private.session_exercises select version_id,'${today}'::date-n,position
      from rehab_private.plan_exercises cross join generate_series(7,8) n where version_id='${day.vid}'`);
  await asUser(p);
  assert.equal((await sessions()).length,2);
  const past = n => sessions("null",`,'${day.plan}','${today}'::date-(${n}),'${day.vid}'`);
  assert.equal((await past(7))[1].started,true);
  await sql("savepoint boundary");
  await assert.rejects(past(8),/stale/);
  await sql("rollback to boundary");
  await assert.rejects(past(-7),/stale/);
  await sql("rollback");
  await sql(`begin; reset role;
    delete from rehab_private.feedback;
    insert into rehab_private.plan_exercises select version_id,position+n,snapshot
      from rehab_private.plan_exercises cross join generate_series(1,2) n where version_id='${day.vid}';
    insert into rehab_private.session_exercises select version_id,'${today}',position
      from rehab_private.plan_exercises where version_id='${day.vid}' on conflict do nothing`);
  await asUser(p);
  await sessions("null",key);
  answer.stopped=false;
  answer.items.push({status:"Completo",pain:"1",effort:"3"},{status:"Saltato",reason:"Altro",detail:"Prova"});
  const mixed = await submit();
  assert.deepEqual(mixed[0].history[0].data.items,answer.items);
  const summary=metrics(mixed);
  assert.deepEqual([summary.sent,summary.total,summary.exercises,summary.count("Completa")],[1,1.5,3,0]);
  await sql("rollback");
  await asUser(t);
  // Fixed Rome calendar. Dec 30 is rest, Jan 2 paused, Jan 3 missing, Jan 4 interrupted.
  await sql(`begin; reset role;
    delete from rehab_private.plan_sessions where version_id='${day.vid}';
    update rehab_private.plan_versions set starts='2025-12-29',published_at='2025-12-28 23:00+00' where id='${day.vid}';
    insert into rehab_private.plan_sessions select '${day.vid}',date '2025-12-29'+n from unnest(array[0,2,3,4,5,6]) n;
    insert into rehab_private.session_exercises select version_id,session_date,position
      from rehab_private.plan_sessions join rehab_private.plan_exercises using(version_id) where version_id='${day.vid}';
    insert into rehab_private.plan_events(plan_id,actor,author,action,occurred_at) values
      ('${day.plan}','${t}','Test','pause','2026-01-01 23:00+00'),
      ('${day.plan}','${t}','Test','resume','2026-01-02 23:00+00');
    insert into rehab_private.feedback(plan,vid,day,interrupted,sent,history)
      select '${day.plan}','${day.vid}',d,stop,d::timestamptz,jsonb_build_array(jsonb_build_object('data',jsonb_build_object('items',jsonb_build_array(item))))
      from (values
        (date '2025-12-29',false,'{"status":"Completo"}'::jsonb),
        (date '2025-12-31',false,'{"status":"Parziale","sets":"1","reps":"5"}'),
        (date '2026-01-01',false,'{"status":"Saltato"}'),
        (date '2026-01-04',true,'{"status":"Completo"}')
      ) as results(d,stop,item)`);
  await asUser(t);
  const calendar=await sessions(`'${target}'`);
  assert.deepEqual(calendar.map(row=>row.day),["2026-01-04","2026-01-03","2026-01-01","2025-12-31","2025-12-29"]);
  const {count:countOutcome,n,sent,total,exercises}=metrics(calendar);
  assert.deepEqual([n,sent,total,exercises],[4,3,1.5,4]);
  assert.deepEqual(["Completa","Parziale","Saltata","Senza riscontro"].map(countOutcome),[1,1,1,1]);
  assert.deepEqual([percent(sent,n),percent(total,exercises),percent(countOutcome("Completa"),n)],["75%","38%","25%"]);
  assert.equal(percent(0,0),"—");
  await sql("rollback");
  await asUser(t);
  console.log("OK · calendario a cavallo d'anno, sospensione, riposo e tre indicatori");
  console.log("OK · tre esiti, recupero a sette giorni e blocco date future");
  console.log("OK · scadenza, sospensione e chiusura");
  console.log("OK · feedback, revisioni, isolamento e idempotenza");
  const models = async (operation, payload={},studio=a) =>
    (await db.query("select personal_templates($1,$2,$3) as value",[studio,operation,JSON.stringify(payload)])).rows[0].value;
  const catalog=()=>models("list",{card});
  const source=(await read(true))[0].versions[0].id;
  await models("from_plan",{source,name:"Base"});
  const [model]=(await catalog()).models;
  const initial=model.versions[0];
  assert.equal(initial.items[0].instructions,"Modificato");
  assert.equal(initial.items[0].notes,"");
  assert.equal(initial.items[0].load,"");
  assert.equal(initial.starts,undefined);
  const ref={id:model.id,revision:model.revision};
  const apply={...ref,card,objective:"Nuovo",starts:"2026-12-31",preview:initial.items};
  await asUser(u);
  assert.deepEqual((await models("list")).models,[]);
  for(const [op,data] of [["from_plan",{source,name:"X"}],["apply",apply],["archive",ref]])
    await assert.rejects(models(op,data),{code:"42501"});
  await asUser(p);
  await assert.rejects(catalog(),{code:"42501"});
  await asUser(t);
  await assert.rejects(models("list",{},b),{code:"42501"});
  const sibling=id(999);
  await sql(`reset role; insert into practices values ('${sibling}','S5'); insert into practice_memberships values ('${sibling}','${t}','therapist')`);
  await asUser(t);
  assert.deepEqual((await models("list",{},sibling)).models,[]);
  await assert.rejects(models("archive",ref,sibling),{code:"42501"});
  await assert.rejects(models("from_plan",{source,name:"X"},sibling),{code:"42501"});
  await assert.rejects(models("create",initial,sibling),/exercise missing/);
  await sql(`reset role; delete from practice_memberships where practice_id='${sibling}'; delete from practices where id='${sibling}'`);
  await asUser(t);
  await assert.rejects(sql("select * from rehab_private.templates"),{code:"42501"});
  await assert.rejects(models("create",{...initial,items:[{...initial.items[0],id:foreign}]}),/exercise missing/);
  await assert.rejects(models("apply",{...apply,card:target,expected:live}),/confirm revision/);
  const pausedPlan=await write(live,"pause");
  await assert.rejects(models("apply",{...apply,card:target,expected:pausedPlan,confirmRevision:true}),/draft conflict/);
  await write(pausedPlan,"resume");
  await sql("update exercises set instructions='Aggiornato'");
  await assert.rejects(models("apply",apply),/library changed/);
  apply.preview=[{...initial.items[0],instructions:"Aggiornato"}];
  await assert.rejects(models("apply",apply),/confirm changes/);
  const rev=await models("apply",{...apply,confirmChanges:true});
  await assert.rejects(models("apply",{...apply,expected:rev,confirmRevision:true}),/draft conflict/);
  const view=()=>scalar(`select read_plans('${a}','${card}') value`);
  const first=(await view())[0].versions[0];
  assert.equal(first.published,null);
  assert.equal(first.starts,"2026-12-31");
  assert.deepEqual(first.items[0].days,[0,7]);
  await asUser(other);
  assert.deepEqual(await read(),[]);
  await asUser(t);
  const edit={...ref,...initial,name:"Base 2"};
  await models("edit",edit);
  await assert.rejects(models("edit",edit),/stale/);
  const latest=(await catalog()).models[0];
  assert.equal(latest.versions.length,2);
  assert.deepEqual(latest.versions[1],initial);
  await models("archive",latest);
  const archived=(await catalog()).models[0];
  await assert.rejects(models("apply",archived),/archived/);
  const publish=async (expected,op)=>scalar(`select write_plan('${a}','${card}','${expected}','${op}','${JSON.stringify({...first,phase:"B"})}',true) value`);
  await publish(await publish(rev,"save"),"publish");
  const final=(await view())[0].versions[0];
  assert.deepEqual((await catalog()).origins[final.id],{name:"Base",version:1});
  assert.equal(final.items[0].instructions,"Aggiornato");
  await models("restore",archived);
  assert.equal((await catalog()).models[0].archived,false);
  await sql(`reset role; delete from exercises where id='${ex}'`);
  await asUser(t);
  const current=(await catalog()).models[0];
  const retry={...apply,id:current.id,revision:current.revision,expected:(await view())[0].revision,confirmRevision:true};
  await assert.rejects(models("apply",retry),/exercise missing/);
  const replacement=await scalar(`insert into exercises(practice_id,name,instructions) values('${a}','Test','Aggiornato') returning id value`);
  await models("apply",{...retry,choices:[replacement],preview:[{...apply.preview[0],id:replacement}],confirmChanges:true});
  assert.equal((await view())[0].versions[0].items[0].id,replacement);
  await sql("reset role");
  await scalar(`select rehab_private.provision_studio('Studio','${u}','${a}') value`);
  const access=async (op,payload={},sid=a)=>(await db.query("select access_console($1,$2,$3) as value",[sid,op,JSON.stringify(payload)])).rows[0].value;
  await asUser(t);
  await assert.rejects(access("overview"),{code:"42501"});
  await assert.rejects(sql("select * from rehab_private.admin_events"),{code:"42501"});
  await asUser(u);
  assert.equal((await access("suspend",{member:u})).error,"last_admin");
  await assert.rejects(sql(`select rehab_private.provision_studio('Test','${u}')`),{code:"42501"});
  const expiredStaff=await access("invite",{email:r+"@example.test"});
  await sql(`reset role; update rehab_private.staff_invites set expires=now()-interval '1 minute' where id='${expiredStaff.id}'`);
  await asUser(r);
  assert.equal((await access("accept",expiredStaff,null)).error,"invalid");
  await asUser(u);
  await access("cancel",{invite:expiredStaff.id});
  const cancelled=await access("invite",{email:r+"@example.test"});
  await access("cancel",{invite:cancelled.id});
  await asUser(r);
  assert.equal((await access("accept",cancelled,null)).error,"invalid");
  await asUser(u);
  await assert.rejects(access("invite",{email:r+"@example.test"}),{code:"P0060"});
  await sql(`reset role; update rehab_private.staff_invites set expires=expires-interval '61 seconds' where id='${cancelled.id}'`);
  await asUser(u);
  const invitation=await access("invite",{email:r+"@example.test"});
  await assert.rejects(access("renew",{invite:invitation.id}),{code:"P0060"});
  await sql(`reset role; update rehab_private.staff_invites set expires=expires-interval '61 seconds' where id='${invitation.id}' and state='pending'`);
  await asUser(u);
  const replacementInvite=await access("renew",{invite:invitation.id});
  assert.equal((await access("accept",invitation,null)).error,"invalid");
  assert.equal((await access("accept",replacementInvite,null)).error,"invalid");
  await asUser(r);
  assert.equal((await access("accept",replacementInvite,null)).studio,a);
  assert.equal((await access("accept",replacementInvite,null)).error,"invalid");
  await asUser(u);
  await access("grant",{member:r});
  await access("demote",{member:r});
  await asUser(r);
  await assert.rejects(access("overview"),{code:"42501"});
  await asUser(u);
  await access("suspend",{member:t});
  const overview=await access("overview");
  assert.ok(overview.members.find(m=>m.id===t).pending>0);
  assert.ok(!JSON.stringify(overview).includes(replacementInvite.token));
  await asUser(t);
  assert.equal(await count("exercises"),0);
  assert.equal(await count("patient_cards"),0);
  assert.equal(await count("clinical_assessments"),0);
  assert.equal(await count("practices"),1);
  for(const action of [()=>read(true),catalog,()=>sessions(`'${target}'`),()=>write(live,"resume")])await assert.rejects(action(),{code:"42501"});
  await asUser(p);
  assert.deepEqual(await read(),[]);
  assert.deepEqual(await sessions(),[]);
  await assert.rejects(submit(2),{code:"42501"});
  await asUser(u);
  await access("reactivate",{member:t});
  await asUser(t);
  const resumed=(await read(true))[0];
  assert.equal(resumed.state,"paused");
  assert.equal((await catalog()).models.length,1);
  assert.equal(await count("clinical_assessments"),1);
  await write(resumed.revision,"resume");
  await access("terminate",{card:target});
  assert.deepEqual(await read(true),[]);
  await asUser(p);
  await assert.rejects(submit(2),{code:"42501"});
  assert.deepEqual(await read(),[]);
  assert.equal(await count("care_assignments"),1);
  await sql("reset role");
  assert.equal(await scalar(`select count(*)::int value from rehab_private.feedback where plan='${day.plan}'`),1);
  const fresh=await scalar(`select rehab_private.provision_studio('Nuovo studio','${q}') value`);
  await asUser(q);
  const setup=await access("overview",{},fresh);
  assert.equal(setup.members[0].role,"admin");
  assert.equal(setup.members[0].admin,true);
  await assert.rejects(access("overview",{},a),{code:"42501"});
  await assert.rejects(models("list",{},fresh),{code:"42501"});
  await sql("reset role");
  await sql(`delete from auth.sessions where user_id='${u}'`);
  await asUser(u);
  assert.equal(await count("practices"),0);
  await assert.rejects(access("overview"),{code:"42501"});
  console.log("OK · amministrazione, inviti, sospensione, revoca e conservazione");
  console.log("OK · modelli, isolamento, revisione, archivio, libreria e provenienza");
  console.log("OK · piani, isolamento tra colleghi con paziente condiviso, versioni e note private");
  await sql(`reset role; delete from practice_memberships where user_id='${t}' and practice_id='${a}';
    set role authenticated; set request.jwt.claim.sub = '${t}'`);
  assert.equal(await count("care_assignments"),1);
  assert.equal(await count("practices"),1);
  console.log("OK · ruoli, studi, assegnazioni, revoca e blocco delle scritture");
} finally {
  await db.close();
}
