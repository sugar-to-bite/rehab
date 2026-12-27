import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { admin, checked, origin } from "./local.mjs";

const passwords = JSON.parse(readFileSync(".s8-local/credentials.json","utf8"));
const studio = checked(await admin.from("practices").select("id").eq("slug","aurora").single()).id;
const cards = checked(await admin.from("patient_cards").select("id,email").eq("practice_id",studio));
const url = suffix => origin+"/area/"+studio+"/pazienti/"+
  cards.find(card => card.email==="paziente"+suffix+"@example.test").id;
const browser = await chromium.launch();
const button = (page,name) => page.getByRole("button",{name,exact:true});

async function login(role) {
  const page = await browser.newPage({viewport:{width:role==="admin"?390:1366,height:840}});
  await page.goto(origin+"/area/clinica/aurora");
  await page.locator("[name=email]").fill(role+"@example.test");
  await page.locator("[name=password]").fill(passwords["aurora-"+role]);
  await button(page,"Accedi").click();
  await page.waitForURL(origin+"/area/"+studio);
  return page;
}

async function review(page,suffix) {
  await page.goto(url(suffix));
  await expect(page.getByText("Sola lettura · Amministratore")).toBeVisible();
  await expect(page.locator("article").first()).toContainText("Percorso dimostrativo aurora");
  await expect(button(page,"Modifica")).toHaveCount(0);
  await button(page,"Valutazioni").click();
  await expect(button(page,"Nuova valutazione")).toHaveCount(0);
  await button(page,"Storico").click();
  await page.locator("summary").first().click();
  await expect(button(page,"Duplica")).toHaveCount(0);
  await button(page,"Feedback").click();
  await expect(page.getByText(/Feedback non disponibile/)).toHaveCount(0);
}

try {
  const director = await login("admin");
  await expect(director.getByRole("link",{name:/Apri scheda di paziente/})).toHaveCount(2);
  await review(director,"");
  await review(director,"2");
  const dual = await login("fisio2");
  await dual.getByRole("combobox",{name:"Assegnazione"}).selectOption("mine");
  await expect(dual.getByRole("link",{name:/Apri scheda di paziente/})).toHaveCount(1);
  await dual.getByRole("link",{name:"Apri scheda di paziente2"}).click();
  await expect(button(dual,"Modifica")).toBeVisible();
  await button(dual,"Valutazioni").click();
  await expect(button(dual,"Nuova valutazione")).toBeVisible();
  await review(dual,"");
  const therapist = await login("fisio");
  await expect(therapist.getByRole("link",{name:"Amministrazione"})).toHaveCount(0);
  await therapist.getByRole("link",{name:"Pazienti",exact:true}).click();
  await expect(therapist.getByRole("link",{name:/Apri scheda di paziente/})).toHaveCount(1);
  expect((await therapist.goto(url("2"))).status()).toBe(404);
  for (const role of ["segreteria","paziente"]) {
    const page = await login(role);
    await expect(page.getByRole("link",{name:"Amministrazione"})).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("Percorso dimostrativo");
    expect((await page.goto(url(""))).status()).toBe(404);
  }
  process.stdout.write("Chromium: quattro ruoli e doppio ruolo OK\n");
  execFileSync("docker",["exec","-i","supabase_db_rehab-clinics","psql","-X","-U","postgres","-v","ON_ERROR_STOP=1"],{
    input:readFileSync("scripts/clinics/check-roles.sql"),stdio:["pipe","ignore","inherit"],
  });
  process.stdout.write("SQL: letture, scritture, revoca e isolamento OK\n");
} finally {
  await browser.close();
}
