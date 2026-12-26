import { chromium, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { existsSync,readFileSync,writeFileSync } from "node:fs";
import process from "node:process";
import { admin, checked, mailpit, origin } from "./local.mjs";

const file = ".s8-local/credentials.json";
const passwords = existsSync(file) ? JSON.parse(readFileSync(file,"utf8")) : {};
const save = () => writeFileSync(file,JSON.stringify(passwords,null,2),{mode:0o600});
const browser = await chromium.launch();
const clinics = checked(await admin.from("practices").select("id,name,slug").order("slug"));
expect(clinics).toHaveLength(2);
const [a,b] = clinics;
const path = c => origin+"/area/clinica/"+c.slug;
const log = message => process.stdout.write(message+"\n");
const email = role => role+"@example.test";
const key = (c,role) => c.slug+"-"+role;
async function code(c,role,title) {
  const inbox = await (await globalThis.fetch(mailpit+"/messages?limit=100")).json();
  const m = inbox.messages.find(item => item.To[0].Address===email(role) && item.Subject===c.name+" · "+title);
  if (!m) throw new Error("Email assente");
  const body = (await (await globalThis.fetch(mailpit+"/message/"+m.ID)).json()).Text;
  expect(body.includes(path(c)+"?modo=")).toBe(true);
  return body.match(/Codice: (\d{8})/)[1];
}
async function submit(p,role,password,token) {
  await p.locator('[name=email]').fill(email(role));
  if (token) {
    await p.locator('[name=token]').fill(token);
    await p.locator('[name=confirm]').fill(password);
  }
  if (password) await p.locator('[name=password]').fill(password);
  await p.locator("form button").click();
}
async function login(p,c,role,password=passwords[key(c,role)]) {
  await p.goto(path(c));
  await submit(p,role,password);
  await p.waitForURL(origin+"/area/"+c.id);
  await expect(p.locator("h1")).toHaveText(c.name);
}
async function identity(c,role) {
  return checked(await admin.from("clinic_accounts").select("alias,user_id")
    .eq("practice_id",c.id).eq("email",email(role)).single());
}
try {
  for (const c of clinics) {
    const roles = ["fisio","admin","paziente"];
    if (c.slug==="aurora") roles.push("segreteria","fisio2","paziente2");
    for (const role of roles) {
      const p = await browser.newPage({viewport:{width:c===a?1366:390,height:844}});
      const k = key(c,role);
      const row = await identity(c,role);
      if (!checked(await admin.auth.admin.getUserById(row.user_id)).user.email_confirmed_at) {
        passwords[k] = randomUUID();
        save();
        const token = await code(c,role,"Attiva account");
        if (c===a && role==="fisio") {
          await p.goto(path(b)+"?modo=invite");
          await submit(p,role,passwords[k],token);
          await expect(p.locator("form [role=alert]")).toContainText("Codice non valido");
        }
        await p.goto(path(c)+"?modo=invite");
        await submit(p,role,passwords[k],token);
        await p.waitForURL(path(c)+"?esito=invite");
      }
      await login(p,c,role);
      if (role==="admin") {
        await p.goto(origin+"/area/"+c.id+"/amministrazione");
        await expect(p.locator("body")).toContainText(email("fisio"));
      }
      if (role==="fisio") await expect(p.locator("body")).toContainText(email("paziente"));
      await expect(p.locator("body")).not.toContainText("@auth.example.test");
      log(c.slug+" "+role+" OK");
      await p.close();
    }
  }
  const first = await browser.newPage(), second = await browser.newPage();
  await first.goto(path(a));
  await submit(first,"fisio",passwords["bosco-fisio"]);
  await first.waitForURL(path(a)+"?errore=1");
  await login(first,a,"fisio");
  await login(second,b,"fisio");
  const foreign = await first.goto(origin+"/area/"+b.id);
  expect(foreign.status()).toBe(404);
  await expect(first.locator("body")).not.toContainText(b.name);
  await expect(first.locator("body")).not.toContainText(email("paziente"));
  const row = await identity(a,"fisio");
  const db = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,
    {auth:{persistSession:false,autoRefreshToken:false}});
  checked(await db.auth.signInWithPassword({email:row.alias,password:passwords["aurora-fisio"]}));
  for (const table of ["patient_cards","care_assignments","practice_memberships"]) {
    const records = checked(await db.from(table).select("practice_id"));
    expect(records.length).toBeGreaterThan(0);
    expect(records.every(r => r.practice_id===a.id)).toBe(true);
  }
  expect((await db.from("clinic_accounts").select("*")).error).toBeTruthy();
  const other = checked(await admin.from("patient_cards").select("id").eq("practice_id",b.id).single());
  const own = checked(await db.from("patient_cards").select("id").single());
  const plans = checked(await db.rpc("read_plans",{studio:a.id,card:own.id}));
  expect(plans[0].versions[0].objective).toBe("Percorso dimostrativo aurora");
  await first.goto(origin+"/area/"+a.id+"/pazienti/"+own.id);
  await expect(first.locator("h1")).toHaveText("paziente");
  const wrongCard = await first.goto(origin+"/area/"+a.id+"/pazienti/"+other.id);
  expect(wrongCard.status()).toBe(404);
  const denied = await db.rpc("read_plans",{studio:b.id,card:other.id});
  expect(!!denied.error || denied.data?.length===0).toBe(true);
  log("RLS and foreign URL OK");
  await first.goto(path(a)+"?modo=richiesta");
  await submit(first,"fisio");
  await first.waitForURL(path(a)+"?modo=recovery&inviata=1");
  const token = await code(a,"fisio","Recupera password");
  const replacement = randomUUID();
  await first.goto(path(b)+"?modo=recovery");
  await submit(first,"fisio",replacement,token);
  await expect(first.locator("form [role=alert]")).toContainText("Codice non valido");
  await first.goto(path(a)+"?modo=recovery");
  await submit(first,"fisio",replacement,token);
  await first.waitForURL(path(a)+"?esito=recovery");
  const old = passwords["aurora-fisio"];
  passwords["aurora-fisio"]=replacement;
  save();
  await submit(first,"fisio",old);
  await first.waitForURL(path(a)+"?errore=1");
  await login(first,a,"fisio");
  await second.reload();
  await expect(second.locator("h1")).toHaveText(b.name);
  await login(second,b,"fisio");
  log("Independent recovery and sessions OK");
} finally {
  await browser.close();
}
