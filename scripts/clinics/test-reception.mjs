import { chromium, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { admin, checked, mailpit, origin } from "./local.mjs";

const file = ".s8-local/credentials.json";
const passwords = JSON.parse(readFileSync(file,"utf8"));
const studio = checked(await admin.from("practices").select("id").eq("slug","aurora").single()).id;
const path = origin+"/area/clinica/aurora";
const home = origin+"/area/"+studio;
const browser = await chromium.launch();
const email = "luca-demo@example.test";
const page = await browser.newPage({viewport:{width:390,height:844}});
page.setDefaultTimeout(10000);
const dialog = page.getByRole("dialog");
const button = (parent,name) => parent.getByRole("button",{name,exact:true});
const row = page.locator("article").filter({hasText:email});
const log = msg => process.stdout.write(msg+"\n");
async function login(p,role) {
  await p.goto(path);
  await p.locator("[name=email]").fill(role+"@example.test");
  await p.locator("[name=password]").fill(passwords["aurora-"+role]);
  await button(p,"Accedi").click();
  await p.waitForURL(home);
}
async function submit(label) {
  await button(dialog,label).click();
  await expect(dialog).toHaveCount(0,{timeout:10000});
}
async function api(role) {
  const db = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,
    {auth:{persistSession:false,autoRefreshToken:false}});
  const {alias} = checked(await admin.from("clinic_accounts").select("alias")
    .eq("practice_id",studio).eq("email",role+"@example.test").single());
  checked(await db.auth.signInWithPassword({email:alias,password:passwords["aurora-"+role]}));
  return db;
}

try {
  await login(page,"segreteria");
  await expect(page.getByText("Anagrafiche pazienti")).toBeVisible();
  await expect(page.getByRole("link",{name:/Amministrazione|Apri scheda|Modelli|Esercizi/})).toHaveCount(0);
  const db = await api("segreteria");
  const list = async () => checked(await db.rpc("reception",{studio,operation:"list",body:{}})).cards;
  const current = async () => (await list()).find(c=>c.email===email);
  const first = (await list())[0];
  expect(Object.keys(first).sort()).toEqual(["active","archived","contact","email","expires","id","name","retry_at","suspended","therapist","version"]);
  for (const table of ["patient_cards","clinical_assessments","exercises","care_assignments"]) {
    expect(checked(await db.from(table).select(table==="care_assignments"?"practice_id":"id"))).toEqual([]);
  }
  for (const [rpc,args] of [
    ["clinic_review",{card:first.id}],["access_console",{operation:"overview",body:{}}],
    ["sessions",{card:first.id}],["personal_templates",{operation:"list",body:{card:first.id}}],
    ["read_plans",{card:first.id}],
  ]) {
    const result = await db.rpc(rpc,{studio,...args});
    if (result.error) expect(result.error.code).toBe("42501");
    else expect(result.data).toEqual([]);
  }
  const other = checked(await admin.from("practices").select("id").eq("slug","bosco").single());
  expect((await db.rpc("reception",{studio:other.id,operation:"list",body:{}})).error?.code).toBe("42501");
  for (const who of ["admin","fisio","paziente"]) {
    const actor = await api(who);
    expect((await actor.rpc("reception",{studio,operation:"list",body:{}})).error?.code).toBe("42501");
  }
  log("Isolamento ruoli e cliniche OK");
  if (!await current()) {
    await button(page,"Nuovo paziente").click();
    await dialog.locator("[name=name]").fill("Luca");
    await dialog.locator("[name=email]").fill(email);
    await submit("Registra paziente");
    await expect(row).toContainText("Da assegnare");
    await button(row,"Modifica anagrafica").click();
    await dialog.locator("[name=name]").fill("Luca Demo");
    await submit("Salva modifiche");
  }
  await page.getByRole("searchbox").fill("luca-demo");
  await expect(row).toContainText("Luca Demo");
  const a = await api("staff-a"), b = await api("staff-b");
  const card = (await current()).id;
  const visible = async client => checked(await client.from("patient_cards").select("id").eq("id",card));
  if (!(await current()).therapist) {
    expect(await visible(a)).toHaveLength(0);
    await button(row,"Assegna").click();
    await dialog.locator("select").selectOption({label:"staff-a@example.test"});
    await submit("Assegna");
    expect(await visible(a)).toHaveLength(1);
    expect(await visible(b)).toHaveLength(0);
  }
  const patient = await browser.newPage();
  if (!(await current()).active) {
    if (!(await current()).expires) {
      await button(row,"Invita via email").click();
      await submit("Invita via email");
    }
    const inbox = await (await globalThis.fetch(mailpit+"/messages?limit=100")).json();
    const mail = inbox.messages.find(m=>m.To[0].Address===email && m.Subject==="Clinica Aurora · Attiva account");
    if (!mail) throw new Error("Missing patient email");
    const body = (await (await globalThis.fetch(mailpit+"/message/"+mail.ID)).json()).Text;
    const password = passwords["aurora-luca-demo"] = randomUUID();
    writeFileSync(file,JSON.stringify(passwords,null,2),{mode:0o600});
    await patient.goto(path+"?modo=invite");
    await patient.locator("[name=email]").fill(email);
    await patient.locator("[name=token]").fill(body.match(/Codice: (\d{8})/)[1]);
    for (const field of ["password","confirm"]) await patient.locator("[name="+field+"]").fill(password);
    await button(patient,"Attiva account").click();
    await patient.waitForURL(path+"?esito=invite",{timeout:10000});
    await page.reload();
  }
  await login(patient,"luca-demo");
  await expect(patient.locator("main")).toContainText("Nessun piano pubblicato");
  log("Anagrafica, assegnazione e accesso paziente OK");
  if (process.argv.includes("--return")) {
    const fromA = (await current()).contact==="staff-a@example.test";
    // Fixture only. No discharge action in the app until FU-03.
    expect(card).toMatch(/^[a-f0-9-]{36}$/);
    execFileSync("docker",["exec","-i","supabase_db_rehab-clinics","psql","-X","-U","postgres",
      "-v","ON_ERROR_STOP=1","-v","card="+card],{
      input:"update public.patient_cards set archived=true where id=:'card' and email='luca-demo@example.test';",
    });
    await page.reload();
    await page.getByRole("combobox",{name:"Stato"}).selectOption({label:"Archiviato"});
    await button(row,"Riattiva paziente").click();
    await dialog.locator("select").selectOption({label:fromA?"staff-b@example.test":"staff-a@example.test"});
    const archived = await current();
    await submit("Riattiva paziente");
    await expect(row).toContainText("Attivo");
    expect(await current()).toMatchObject({id:card,active:true,archived:false});
    expect(checked(await db.rpc("reception",{studio,operation:"reactivate",body:archived}))).toEqual({error:"stale"});
    expect(await visible(fromA?a:b)).toHaveLength(0);
    expect(await visible(fromA?b:a)).toHaveLength(1);
    await patient.reload();
    await expect(patient.locator("main")).toContainText("Nessun piano pubblicato");
    log("Riattivazione sulla stessa scheda, cambio fisioterapista e doppio invio OK");
  }
  const fromA = (await current()).contact==="staff-a@example.test";
  const previous = await browser.newPage();
  const incoming = await browser.newPage({viewport:{width:360,height:800}});
  const detail = home+"/pazienti/"+card;
  const notice = p => p.locator("aside").filter({hasText:"Rivedi lo storico"});
  await login(previous,fromA?"staff-a":"staff-b");
  await previous.goto(detail);
  await expect(previous.locator("h1")).toHaveText("Luca Demo");
  await login(incoming,fromA?"staff-b":"staff-a");
  await expect(incoming.locator("main")).not.toContainText("Luca Demo");
  await button(row,"Riassegna").click();
  await dialog.locator("select").selectOption({label:fromA?"staff-b@example.test":"staff-a@example.test"});
  await submit("Riassegna");
  expect(await visible(fromA?a:b)).toHaveLength(0);
  expect(await visible(fromA?b:a)).toHaveLength(1);
  expect((await current()).id).toBe(card);
  await patient.reload();
  await expect(patient.locator("main")).toContainText("Nessun piano pubblicato");
  log("Cambio assegnazione a sessioni aperte OK");
  await previous.evaluate(()=>globalThis.dispatchEvent(new globalThis.Event("focus")));
  await expect(previous.getByRole("heading",{name:"Luca Demo"})).toHaveCount(0,{timeout:15000});
  expect((await previous.reload()).status()).toBe(404);
  await previous.goto(home);
  await expect(previous.locator("main")).not.toContainText("Luca Demo");
  await incoming.reload();
  await notice(incoming).getByRole("link",{name:"Consulta assegnazione di Luca Demo"}).click();
  await incoming.waitForURL(detail);
  await expect(notice(incoming)).toBeVisible();
  await incoming.reload();
  await button(notice(incoming),"Segna come letto").click();
  await expect(notice(incoming)).toHaveCount(0);
  await incoming.goto(home);
  await expect(incoming.getByRole("link",{name:"Consulta assegnazione di Luca Demo"})).toHaveCount(0);
  await incoming.getByRole("link",{name:"Pazienti",exact:true}).click();
  await expect(incoming.getByRole("link",{name:"Apri scheda di Luca Demo"})).toBeVisible();
  // Restore the original assignment. This is a new notice for the first clinician.
  await button(row,"Riassegna").click();
  await dialog.locator("select").selectOption({label:fromA?"staff-a@example.test":"staff-b@example.test"});
  await submit("Riassegna");
  await previous.reload();
  await expect(notice(previous)).toContainText("Luca Demo");
  await incoming.evaluate(()=>globalThis.dispatchEvent(new globalThis.Event("focus")));
  await expect(incoming.getByRole("link",{name:"Apri scheda di Luca Demo"})).toHaveCount(0,{timeout:15000});
  log("Avviso, lettura persistente e ritorno al primo fisioterapista OK");
} finally {
  await browser.close();
}
