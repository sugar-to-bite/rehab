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
  const body = JSON.stringify({objective:"Test",phase:"A",starts:"2026-12-19",weeks:2,restrictions:"",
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
  console.log("OK · piani, isolamento tra colleghi con paziente condiviso, versioni e note private");
  await sql(`reset role; delete from practice_memberships where user_id='${t}' and practice_id='${a}';
    set role authenticated; set request.jwt.claim.sub = '${t}'`);
  assert.equal(await count("care_assignments"),1);
  assert.equal(await count("practices"),1);
  console.log("OK · ruoli, studi, assegnazioni, revoca e blocco delle scritture");
} finally {
  await db.close();
}
