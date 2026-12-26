import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { admin, checked, origin } from "./local.mjs";

const passwords = JSON.parse(readFileSync(".s8-local/credentials.json","utf8"));
const studio = checked(await admin.from("practices").select("id").eq("slug","aurora").single()).id;
const home = origin+"/area/"+studio;
const browser = await chromium.launch();
const button = (parent,name) => parent.getByRole("button",{name,exact:true});
const first = "giulia-iniziale@example.test";
const second = "giulia-demo@example.test";
const person = "Giulia D’Angiò";
const lookup = async () => checked(await admin.from("patient_cards")
  .select("id,full_name,email,therapist_id").eq("practice_id",studio).in("email",[first,second]).maybeSingle());

async function login(account,width) {
  const p = await browser.newPage({viewport:{width,height:844}});
  p.setDefaultTimeout(12000);
  await p.goto(origin+"/area/clinica/aurora");
  await p.locator("[name=email]").fill(account+"@example.test");
  await p.locator("[name=password]").fill(passwords["aurora-"+account]);
  await button(p,"Accedi").click();
  await p.waitForURL(home);
  return p;
}

try {
  const p = await login("segreteria",360);
  const dialog = p.getByRole("dialog");
  const name = dialog.locator("[name=name]");
  const email = dialog.locator("[name=email]");
  const query = p.getByRole("searchbox");
  const row = p.getByRole("article",{name:person});
  const record = await lookup();
  if (record && (record.therapist_id || record.full_name!==person))
    throw new Error("Scheda di prova già modificata, dati preservati");
  await button(p,"Nuovo paziente").click();
  await name.fill("   ");
  await email.fill(first);
  await button(dialog,"Registra paziente").click();
  await expect(name).toBeFocused();
  await name.fill("  Giulia   D’Angiò ");
  await email.fill("giulia..demo@example.test");
  await button(dialog,"Registra paziente").click();
  await expect(email).toBeFocused();
  await email.fill("PAZIENTE@EXAMPLE.TEST");
  await button(dialog,"Registra paziente").click();
  await expect(dialog.getByRole("alert")).toContainText("già in uso");
  await expect(email).toBeFocused();
  await expect(name).toHaveValue(person);
  if (!record) {
    await email.fill(first.toUpperCase());
    await button(dialog,"Registra paziente").click();
  } else {
    await button(dialog,"Annulla").click();
    await button(p,"Scarta modifiche").click();
  }
  await expect(dialog).toHaveCount(0);
  const before = await lookup();
  await p.getByRole("combobox",{name:"Stato"}).selectOption("Da assegnare");
  await query.fill("ANGIO    giu");
  await expect(row).toContainText(before.email);
  await expect(p.getByRole("article")).toHaveCount(1);
  await query.fill(before.email);
  await button(row,"Modifica anagrafica").click();
  await email.fill("fisio@example.test");
  await button(dialog,"Salva modifiche").click();
  await expect(dialog.getByRole("alert")).toContainText("già in uso");
  const next = before.email===first ? second : first;
  await email.fill(next);
  await button(dialog,"Salva modifiche").click();
  await expect(row).toContainText(next);
  await expect(query).toHaveValue(next);
  await button(row,"Modifica anagrafica").click();
  await name.fill("Modifica da scartare");
  await button(dialog,"Annulla").click();
  await button(p,"Scarta modifiche").click();
  await button(p,"Azzera filtri").click();
  await p.reload();
  await expect(row).toContainText("Da assegnare");
  expect(await lookup()).toEqual({...before,email:next});
  const active = p.locator("article").filter({hasText:"paziente@example.test"});
  await button(active,"Modifica anagrafica").click();
  await expect(email).toHaveAttribute("readonly","");
  await button(dialog,"Annulla").click();
  const therapist = await login("fisio",1366);
  await expect(therapist.locator("main")).not.toContainText(person);
  expect((await therapist.goto(home+"/pazienti/"+before.id)).status()).toBe(404);
  process.stdout.write("Chromium: validazione, ricerca, duplicati, modifica, annullamento e diniego URL OK\n");
  execFileSync("docker",["exec","-i","supabase_db_rehab-clinics","psql","-X","-U","postgres","-v","ON_ERROR_STOP=1"],{
    input:readFileSync("scripts/clinics/check-registry.sql"),stdio:["pipe","ignore","inherit"],
  });
  process.stdout.write("SQL: isolamento, vincoli e passaggio all’assegnazione OK\n");
} finally {
  await browser.close();
}
