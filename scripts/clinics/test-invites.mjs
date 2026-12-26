import { chromium, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import process from "node:process";
import { admin, checked, mailpit, origin } from "./local.mjs";

const file = ".s8-local/credentials.json";
const passwords = JSON.parse(readFileSync(file,"utf8"));
const studio = checked(await admin.from("practices").select("id").eq("slug","aurora").single()).id;
const path = origin+"/area/clinica/aurora";
const home = origin+"/area/"+studio;
const fixture = process.argv[2] ?? "invito-demo";
if (!/^invito-demo(-[0-9]+)?$/.test(fixture)) throw new Error("Usa invito-demo o invito-demo-N");
const email = fixture+"@example.test";
const account = async () => checked(await admin.from("clinic_accounts").select("user_id,alias")
  .eq("practice_id",studio).eq("email",email).maybeSingle());
const card = async () => checked(await admin.from("patient_cards").select("id,patient_id,therapist_id,office_version,expires_at")
  .eq("practice_id",studio).eq("email",email).maybeSingle());
const browser = await chromium.launch();
const office = await browser.newPage({viewport:{width:390,height:844}});
const mobile = await browser.newPage({viewport:{width:360,height:800}});
const button = (parent,name) => parent.getByRole("button",{name,exact:true});
const row = office.locator("article").filter({hasText:email});
const dialog = office.getByRole("dialog");
const log = msg => process.stdout.write(msg+"\n");

async function submit(label) {
  await button(dialog,label).click();
  await expect(dialog).toHaveCount(0,{timeout:10000});
}
async function login(page,address,password) {
  await page.goto(path);
  await page.locator("[name=email]").fill(address);
  await page.locator("[name=password]").fill(password);
  await button(page,"Accedi").click();
  await page.waitForURL(home,{timeout:15000});
}
async function inbox() {
  const messages = (await (await globalThis.fetch(mailpit+"/messages?limit=100")).json()).messages;
  return messages.filter(m=>m.To[0].Address===email && m.Subject==="Clinica Aurora · Attiva account");
}
async function code(message) {
  const body = (await (await globalThis.fetch(mailpit+"/message/"+message.ID)).json()).Text;
  const token = body.match(/Codice: (\d{8})/)?.[1];
  if (!token || !body.split(/\r?\n/).includes(path+"?modo=invite") || /@auth\.|QR|#/.test(body))
    throw new Error("Contenuto dell’invito inatteso");
  return token;
}
async function activate(page,token,password,allowed) {
  await page.goto(path+"?modo=invite");
  await page.locator("[name=email]").fill(email);
  await page.locator("[name=token]").fill(token);
  for (const field of ["password","confirm"]) await page.locator("[name="+field+"]").fill(password);
  await button(page,"Attiva account").click();
  if (allowed) await page.waitForURL(path+"?esito=invite",{timeout:12000});
  else await expect(page.locator("form [role=alert]")).toContainText("Codice non valido");
}
try {
  await login(office,"segreteria@example.test",passwords["aurora-segreteria"]);
  const client = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,
    {auth:{autoRefreshToken:false,persistSession:false}});
  const secretary = checked(await admin.from("clinic_accounts").select("alias")
    .eq("practice_id",studio).eq("email","segreteria@example.test").single());
  checked(await client.auth.signInWithPassword({email:secretary.alias,password:passwords["aurora-segreteria"]}));
  const existing = await card();
  if (!existing) {
    await button(office,"Nuovo paziente").click();
    await dialog.locator("[name=name]").fill("Rita Demo");
    await dialog.locator("[name=email]").fill(email);
    await submit("Registra paziente");
  }
  await office.getByRole("searchbox").fill(email);
  if (!(await card()).therapist_id) {
    await button(row,"Assegna").click();
    await dialog.locator("select").selectOption({label:"staff-a@example.test"});
    await submit("Assegna");
  }
  await expect(row.getByText(/QR|Copia link/)).toHaveCount(0);
  await mobile.goto(origin+"/area/invito");
  await expect(mobile).toHaveURL(origin+"/area/accesso");
  const key = "aurora-"+fixture;
  if (!existing?.patient_id) {
    if (!(await card()).expires_at) {
      await button(row,"Invita via email").click();
      await submit("Invita via email");
      await expect(row.getByRole("button",{name:/Reinvia invito tra/})).toBeDisabled();
    }
    const before = await card();
    const first = (await inbox())[0];
    const old = await code(first);
    const alias = (await account()).alias;
    const renew = () => client.rpc("reception",{studio,operation:"renew",
      body:{id:before.id,version:before.office_version}});
    if (Date.parse(before.expires_at)-Date.now()>545000)
      expect(checked(await renew()).error).toBe("wait");
    log("Invito email OK. Attesa del reinvio consentito.");
    await button(row,"Reinvia invito").click({timeout:75000});
    await submit("Reinvia invito");
    const latest = (await inbox())[0];
    expect(latest.ID!==first.ID).toBe(true);
    expect((await account()).alias!==alias).toBe(true);
    expect(checked(await renew()).error).toBe("stale");
    await activate(mobile,old,randomUUID(),false);
    expect((await account()).user_id).toBeNull();
    expect((await card()).patient_id).toBeNull();
    passwords[key]=randomUUID();
    writeFileSync(file,JSON.stringify(passwords,null,2),{mode:0o600});
    await activate(mobile,await code(latest),passwords[key],true);
    log("Vecchio codice respinto e nuovo codice accettato OK");
  }
  const active = await card();
  expect(active.patient_id).toBeTruthy();
  expect(active.patient_id).toBe((await account()).user_id);
  expect(active.expires_at).toBeNull();
  const replay = await browser.newPage();
  await activate(replay,await code((await inbox())[0]),randomUUID(),false);
  await login(mobile,email,passwords[key]);
  await expect(mobile.locator("main")).toContainText("Nessun piano pubblicato");
  await office.reload();
  await expect(row).toContainText("Attivo");
  await expect(row.getByRole("button",{name:/invito|invita/i})).toHaveCount(0);
  expect(checked(await client.rpc("reception",{studio,operation:"invite",
    body:{id:active.id,version:active.office_version}})).error).toBeTruthy();
  log("Riuso respinto, password invariata, accesso senza piano e stato attivo OK");
} finally {
  await browser.close();
}
