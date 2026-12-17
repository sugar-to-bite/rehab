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
  await sql(`reset role; delete from practice_memberships where user_id='${t}' and practice_id='${a}';
    set role authenticated; set request.jwt.claim.sub = '${t}'`);
  assert.equal(await count("care_assignments"),1);
  assert.equal(await count("practices"),1);
  console.log("OK · ruoli, studi, assegnazioni, revoca e blocco delle scritture");
} finally {
  await db.close();
}
