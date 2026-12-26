import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { request } from "@playwright/test";
import process from "node:process";
import console from "node:console";
import { Buffer } from "node:buffer";
const { fetch, setTimeout, URL } = globalThis;

const base = "http://127.0.0.1:57321";
const mail = "http://127.0.0.1:57324/api/v1";
const keys = JSON.parse(process.env.S8_KEYS);
assert.equal(keys.API_URL, base);
const client = (key = keys.ANON_KEY) => createClient(base, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const admin = client(keys.SERVICE_ROLE_KEY);
const email = randomUUID() + "@example.test";
const accounts = ["a","b"].map(slug => ({
  slug, email, alias: randomUUID()+"@auth.example.test", password: randomUUID(), db: client(),
}));
const secret = Buffer.from(process.env.S8_SECRET.split("_")[1], "base64");
const server = createServer(async (req, res) => {
  try {
    assert.equal(req.url, "/mail");
    let body = "";
    for await (const chunk of req) body += chunk;
    const header = name => req.headers["webhook-"+name];
    assert(Math.abs(Date.now()/1000 - Number(header("timestamp"))) < 300);
    const signature = createHmac("sha256", secret)
      .update([header("id"),header("timestamp"),body].join(".")).digest();
    assert(timingSafeEqual(signature, Buffer.from(header("signature").split(",")[1],"base64")));
    const {user, email_data: data} = JSON.parse(body);
    const account = accounts.find(x => x.alias === user.email);
    const type = data.email_action_type;
    console.log("Hook", type, account?.slug);
    if (!account || !["invite","recovery"].includes(type)) return res.writeHead(403).end();
    const sent = await fetch(mail+"/send", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({From:{Email:"lab@example.test"},To:[{Email:account.email}],
        Subject:type+" "+account.slug,Text:data.token}),
    });
    assert.equal(sent.ok,true);
    res.setHeader("Content-Type","application/json");
    res.end("{}");
  } catch (error) {
    console.error("Hook failed",error.name,error.stack.split("\n")[1]);
    res.writeHead(400).end();
  }
});
async function code(account,type) {
  const inbox = await (await fetch(mail+"/messages")).json();
  const msg = inbox.messages.find(m => m.To[0].Address === email && m.Subject === type+" "+account.slug);
  assert(msg,"Missing "+type);
  const token = (await (await fetch(mail+"/message/"+msg.ID)).json()).Text.trim();
  assert(/^\d{8}$/.test(token));
  return token;
}
function ok({data,error}) {
  if(error) throw error;
  return data;
}
const verify = (x,token,type) => x.db.auth.verifyOtp({email:x.alias,token,type});
const login = (x,password=x.password) => x.db.auth.signInWithPassword({email:x.alias,password});
const [a,b] = accounts;
await new Promise(resolve => server.listen(57328,"0.0.0.0",resolve));
try {
  for(const x of accounts) {
    x.id = ok(await admin.auth.admin.inviteUserByEmail(x.alias)).user.id;
    x.token = await code(x,"invite");
  }
  assert.notEqual(a.id,b.id);
  assert((await verify(b,a.token,"invite")).error);
  for(const x of accounts) {
    assert.equal(ok(await verify(x,x.token,"invite")).user.id,x.id);
    ok(await x.db.auth.updateUser({password:x.password}));
    assert((await verify(x,x.token,"invite")).error);
  }
  console.log("Invites OK");
  assert((await login(a,b.password)).error);
  assert((await login(b,a.password)).error);
  for(const x of accounts) ok(await login(x));
  console.log("Alias visible via getUser:",ok(await a.db.auth.getUser()).user.email === a.alias);
  await new Promise(resolve=>setTimeout(resolve,1500));
  ok(await a.db.auth.resetPasswordForEmail(a.alias));
  const token = await code(a,"recovery");
  assert((await verify(b,token,"recovery")).error);
  assert.equal(ok(await verify(a,token,"recovery")).user.id,a.id);
  const old = a.password;
  a.password = randomUUID();
  ok(await a.db.auth.updateUser({password:a.password}));
  assert((await login(a,old)).error);
  ok(await login(a));
  ok(await login(b));
  console.log("Recovery OK");
  assert((await verify(a,token,"recovery")).error);
  ok(await b.db.auth.resetPasswordForEmail(b.alias));
  const second = await code(b,"recovery");
  assert((await verify(a,second,"recovery")).error);
  assert.equal(ok(await verify(b,second,"recovery")).user.id,b.id);
  b.password = randomUUID();
  ok(await b.db.auth.updateUser({password:b.password}));
  ok(await login(b));
  assert.equal(ok(await a.db.auth.getUser()).user.id,a.id);
  const change = await a.db.auth.updateUser({email:randomUUID()+"@example.test"});
  console.log("Email change rejected:",!!change.error);
  assert(change.error);
  assert.equal(ok(await a.db.auth.getUser()).user.email,a.alias);
  a.clinic = randomUUID();
  b.clinic = randomUUID();
  const params = {ca:a.clinic,cb:b.clinic,ua:a.id,ub:b.id,pa:randomUUID(),pb:randomUUID(),mail:email};
  let input = readFileSync(new URL("./schema.sql",import.meta.url),"utf8");
  for(const [key,value] of Object.entries(params)) {
    assert(/^[a-z0-9@.-]+$/.test(value));
    input = input.replaceAll(":"+key,value);
  }
  execFileSync("docker",["exec","-i","supabase_db_rehab-s8-lab","psql","-U","postgres","-v","ON_ERROR_STOP=1"],{input});
  await new Promise(resolve=>setTimeout(resolve,1500));
  for(const x of accounts) {
    const jwt = ok(await x.db.auth.getSession()).session.access_token;
    const api = await request.newContext({baseURL:base,extraHTTPHeaders:{
      apikey:keys.ANON_KEY, Authorization:"Bearer "+jwt,
    }});
    try {
      for(const target of accounts) {
        const response = await api.post("/rest/v1/rpc/s8_probe",{data:{slug:target.clinic}});
        assert.equal(response.status(),200);
        assert.equal(await response.json(),x===target);
      }
    } finally { await api.dispose(); }
  }
  console.log("SQL constraints, RLS and Playwright API sessions OK");
  const sessions = new Map();
  const site = createServer(async (req,res) => {
    try {
      const target = accounts.find(x => req.url === "/"+x.slug);
      if(!target) return res.writeHead(404).end();
      if(req.method === "POST") {
        let body = "";
        for await(const part of req) body+=part;
        const credentials = JSON.parse(body);
        if(credentials.email !== target.email) return res.writeHead(401).end();
        const db = client();
        const result = await db.auth.signInWithPassword({email:target.alias,password:credentials.password});
        if(result.error) return res.writeHead(401).end();
        const cookie = "session="+randomUUID();
        sessions.set(cookie,db);
        return res.writeHead(204,{"Set-Cookie":cookie+"; HttpOnly; SameSite=Strict; Path=/"}).end();
      }
      const db = sessions.get(req.headers.cookie);
      const allowed = db && ok(await db.rpc("s8_probe",{slug:target.clinic}));
      res.writeHead(allowed ? 200 : 403).end();
    } catch { res.writeHead(500).end(); }
  });
  await new Promise(resolve=>site.listen(0,"127.0.0.1",resolve));
  const context = () => request.newContext({baseURL:"http://127.0.0.1:"+site.address().port});
  const browsers = [await context(),await context()];
  try {
    for(const [index,x] of accounts.entries()) {
      const response = await browsers[index].post("/"+x.slug,{data:{email,password:x.password}});
      assert.equal(response.status(),204);
    }
    for(const [index,x] of accounts.entries()) {
      for(const target of accounts) {
        assert.equal((await browsers[index].get("/"+target.slug)).status(),target===x ? 200 : 403);
      }
    }
    console.log("Local URL and cookie isolation OK");
  } finally {
    site.close();
    await Promise.all(browsers.map(ctx=>ctx.dispose()));
  }
} finally {
  server.close();
}
