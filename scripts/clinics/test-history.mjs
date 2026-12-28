import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import process from "node:process";
import { demoSeed } from "./demo-seed.mjs";

// Disposable Postgres. Only Auth and the password functions are simulated.
const db=new PGlite();
const passwords={};
async function restore() {
  await db.exec(demoSeed(passwords).replace("\\set ON_ERROR_STOP on",""));
  await db.exec(`insert into auth.sessions(user_id) select id from auth.users;`);
  const result=[];
  for (const slug of ["aurora","bosco"]) {
    const {rows}=await db.query(`select a.email,m.role,c.full_name,c.archived,t.email owner
      from public.practices p join public.clinic_accounts a on a.practice_id=p.id
      join public.practice_memberships m on m.user_id=a.user_id
      left join public.patient_cards c on c.patient_id=a.user_id
      left join public.clinic_accounts t on t.user_id=c.therapist_id
      where p.slug=$1 order by a.email`,[slug]);
    assert.equal(rows.length,slug==="aurora"?20:19);
    result.push(rows);
    for(const [login,rpc] of [["admin","clinic_dashboard"],["segreteria","reception"],["paziente1","patient_journey"],["paziente2","patient_journey"]]) {
      const {rows:[account]}=await db.query(`select p.id,set_config('request.jwt.claims',jsonb_build_object(
        'sub',a.user_id,'session_id',s.id)::text,false)
        from public.practices p join public.clinic_accounts a on a.practice_id=p.id
        join auth.sessions s on s.user_id=a.user_id where p.slug=$1 and a.email=$2`,[slug,login+"@example.test"]);
      const args=rpc==="reception"?",$2,$3":"";
      const {rows:[{data}]}=await db.query("select public."+rpc+"($1"+args+") data",
        args?[account.id,"list","{}"]:[account.id]);
      if(login==="admin") {
        assert.deepEqual([data.patients,data.active,data.closed,data.archived,data.therapists],
          slug==="aurora"?[15,8,3,2,3]:[15,7,4,3,2]);
        assert.ok(data.sessions.reported>0 && data.sessions.complete>0);
        result.push(data);
      } else if(login==="segreteria") {
        assert.deepEqual(data.metrics,slug==="aurora"?{active:8,ending:6}:{active:7,ending:5});
        result.push(data.metrics);
      } else {
        const alex=login==="paziente1";
        const patient=rows.find(r=>r.email===login+"@example.test");
        assert.equal(patient.owner,alex?"fisio1@example.test":"fisio2@example.test");
        assert.equal(patient.full_name,alex?"Alex Riva":"Giulia Serra");
        assert.equal(data.length,2);
        assert.equal(data[1].state,alex?"open":"closed");
        assert.ok(data.every(v=>v.reports.length>0));
        result.push(data.map(v=>({...v,id:null})));
      }
    }
  }
  const events=(await db.query(`select c.full_name,e.operation,e.at::date::text as day from rehab_private.office_events e
    join public.patient_cards c on c.id=e.card where e.operation in ('return','reactivate') order by e.at`)).rows;
  assert.equal(events.length,4);
  assert.ok(events.every(e=>e.full_name==="Giulia Serra"));
  assert.ok(events[0].day<events[2].day);
  await db.exec("drop view people; drop table roster;");
  return [...result,events];
}
try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema extensions;
    create function extensions.gen_salt(text,int) returns text language sql as $$select ''::text$$;
    create function extensions.crypt(text,text) returns text language sql as $$select 'test'::text$$;
    create table auth.users(instance_id uuid,id uuid primary key,aud text,role text,email text,encrypted_password text,
      email_confirmed_at timestamptz,raw_app_meta_data jsonb,raw_user_meta_data jsonb,created_at timestamptz,updated_at timestamptz,
      confirmation_token text,recovery_token text,email_change text,email_change_token_new text,email_change_token_current text,
      phone_change text,phone_change_token text,reauthentication_token text);
    create table auth.identities(provider_id text,user_id uuid references auth.users,identity_data jsonb,provider text,created_at timestamptz,updated_at timestamptz);
    create table auth.sessions(id uuid default gen_random_uuid(),user_id uuid references auth.users,created_at timestamptz default clock_timestamp());
    create function auth.jwt() returns jsonb language sql as $$select current_setting('request.jwt.claims',true)::jsonb$$;
    create function auth.uid() returns uuid language sql as $$select (auth.jwt()->>'sub')::uuid$$;
  `);
  for(const name of readdirSync("supabase/migrations").filter(f=>f.endsWith(".sql")).sort())
    await db.exec(readFileSync("supabase/migrations/"+name,"utf8"));
  const before=await restore();
  await db.exec("update public.patient_cards set full_name='Modifica demo' where full_name='Alex Riva'");
  assert.deepEqual(await restore(),before);
  process.stdout.write("Due ripristini OK · 39 profili, assegnazioni, dashboard, storico e rientri\n");
} catch (error) {
  process.stderr.write(error.message+" "+(error.where??"")+"\n");
  process.exitCode=1;
} finally { await db.close(); }
