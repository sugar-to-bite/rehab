import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {readFileSync} from "node:fs";


export function demoSeed(passwords) {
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
  const seed = readFileSync("scripts/clinics/demo.sql","utf8")+"\n"+readFileSync("scripts/clinics/demo-history.sql","utf8");
  return "BEGIN;\nCREATE TEMP TABLE roster AS SELECT *,gen_random_uuid() uid FROM jsonb_to_recordset('"+
      JSON.stringify(rows)+"') AS r(slug text,login text,role text,n int,state text,password text,owner text);\n"+
      seed+"\nCOMMIT;\n";
}
