import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {randomBytes} from "node:crypto";
import {existsSync, readFileSync, realpathSync, writeFileSync} from "node:fs";
import process from "node:process";

// Pin Docker Desktop locally, even with a remote context configured.
const docker = (...args) => execFileSync("docker",[
  "--host","npipe:////./pipe/dockerDesktopLinuxEngine",...args
],{encoding:"utf8"});
assert.equal(process.env.SUPABASE_URL,"http://127.0.0.1:58421","Carica setup.ps1 -Demo");
const [db] = JSON.parse(docker("inspect","supabase_db_rehab-demo"));
const labels = db.Config.Labels;
assert.equal(labels["com.supabase.cli.project"],"rehab-demo");
assert.equal(labels["com.supabase.cli.workdir"],realpathSync(".s8-demo"));
assert.equal(labels["com.docker.compose.service"],"db");
const file = ".s8-demo/credentials.json";
const passwords = existsSync(file) ? JSON.parse(readFileSync(file,"utf8")) : {};
const rows = [];
for (const slug of ["aurora","bosco"]) {
  const count = slug==="aurora" ? 3 : 2;
  function add(login,role,n=0,state="") {
    const key = slug+"-"+login;
    passwords[key] ??= randomBytes(18).toString("hex");
    assert.match(passwords[key],/^[a-f0-9]{36}$/);
    rows.push({slug,login,role,n,state,password:passwords[key],owner:"fisio"+(1+(n-1)%count)});
  }
  add("admin","admin");
  add("segreteria","secretary");
  for (let i=1;i<=count;i++) add("fisio"+i,"therapist");
  for (let i=1;i<=15;i++) add("paziente"+i,"patient",i,
    i<=count+5 ? "open" : i<=10 ? "closed" : "waiting");
}
if (!existsSync(file)) writeFileSync(file,JSON.stringify(passwords,null,2),{flag:"wx",mode:0o600});
else assert.deepEqual(passwords,JSON.parse(readFileSync(file,"utf8")));

const seed = readFileSync("scripts/clinics/demo.sql","utf8");
execFileSync("docker",["--host","npipe:////./pipe/dockerDesktopLinuxEngine","exec","-i",db.Id,
  "psql","-X","-q","-U","postgres","-v","ON_ERROR_STOP=1"],{
  input:"BEGIN;\nCREATE TEMP TABLE roster AS SELECT *,gen_random_uuid() uid FROM jsonb_to_recordset('"+
    JSON.stringify(rows)+"') AS r(slug text,login text,role text,n int,state text,password text,owner text);\n"+
    seed+"\nCOMMIT;\n",stdio:["pipe","inherit","inherit"],
});
const cleared = await globalThis.fetch("http://127.0.0.1:58424/api/v1/messages",{method:"DELETE",redirect:"error"});
assert.ok(cleared.ok,"Database ripristinato, pulizia Mailpit demo fallita");
process.stdout.write("Demo locale ripristinata · 2 cliniche, 9 operatori e 30 pazienti\n");
