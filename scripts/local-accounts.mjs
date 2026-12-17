import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";

const output = execFileSync(process.execPath, ["node_modules/supabase/dist/supabase.js", "status", "-o", "env"], {encoding:"utf8"});
const env = Object.fromEntries([...output.matchAll(/^(\w+)="([^"]*)"\r?$/gm)].map(([,k,v])=>[k,v]));
assert.equal(env.API_URL, "http://127.0.0.1:56321");
assert.ok(env.PUBLISHABLE_KEY?.startsWith("sb_publishable_"));
const admin = createClient(env.API_URL, env.SECRET_KEY || env.SERVICE_ROLE_KEY, {
  auth: {persistSession:false,autoRefreshToken:false}
});
const settings = `SUPABASE_URL=${env.API_URL}\nSUPABASE_PUBLISHABLE_KEY=${env.PUBLISHABLE_KEY}\n`;
if (existsSync(".env.local")) {
  assert.ok(readFileSync(".env.local","utf8").includes(settings), "Configurazione locale diversa. Nessun file sovrascritto.");
} else writeFileSync(".env.local",settings,{flag:"wx",mode:0o600});

const file = ".local-accounts.json";
if (!existsSync(file)) {
  const account = role => ({email:role+"-"+randomUUID()+"@example.test", password:randomUUID()});
  writeFileSync(file, JSON.stringify({
    therapist:account("fisio"), patient:account("paziente"),
    first:randomUUID(), second:randomUUID()
  },null,2),{flag:"wx",mode:0o600});
}
const accounts = JSON.parse(readFileSync(file,"utf8"));
async function provision(credentials) {
  const client = createClient(env.API_URL,env.PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const existing = await client.auth.signInWithPassword(credentials);
  if (existing.data.user) {
    await client.auth.signOut();
    return existing.data.user.id;
  }
  const {data,error} = await admin.auth.admin.createUser({...credentials,email_confirm:true});
  if (error) throw error;
  return data.user.id;
}
const therapist = await provision(accounts.therapist);
const patient = await provision(accounts.patient);
const { first, second } = accounts;
await admin.from("practices").upsert([{id:first,name:"Studio Aurora"},{id:second,name:"Studio Bosco"}]).throwOnError();
await admin.from("practice_memberships").upsert([
  {practice_id:first,user_id:therapist,role:"therapist"},
  {practice_id:second,user_id:therapist,role:"therapist"},
  {practice_id:first,user_id:patient,role:"patient"}
]).throwOnError();
await admin.from("care_assignments").upsert({practice_id:first,therapist_id:therapist,patient_id:patient}).throwOnError();
process.stdout.write("Account di prova locali pronti in .local-accounts.json\n");
