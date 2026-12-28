import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {demoSeed} from "./demo-seed.mjs";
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
const input=demoSeed(passwords);
if (!existsSync(file)) writeFileSync(file,JSON.stringify(passwords,null,2),{flag:"wx",mode:0o600});
else assert.deepEqual(passwords,JSON.parse(readFileSync(file,"utf8")));

execFileSync("docker",["--host","npipe:////./pipe/dockerDesktopLinuxEngine","exec","-i",db.Id,
  "psql","-X","-q","-U","postgres","-v","ON_ERROR_STOP=1"],{
  input,stdio:["pipe","inherit","inherit"],
});
const cleared = await globalThis.fetch("http://127.0.0.1:58424/api/v1/messages",{method:"DELETE",redirect:"error"});
assert.ok(cleared.ok,"Database ripristinato, pulizia Mailpit demo fallita");
process.stdout.write("Demo locale ripristinata · 2 cliniche, 9 operatori e 30 pazienti\n");
