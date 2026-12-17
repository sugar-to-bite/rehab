import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const configured = existsSync(".local-accounts.json");
test.skip(!configured, "Richiede gli account Supabase locali");

function localAdmin() {
  const output = execFileSync(process.execPath, ["node_modules/supabase/dist/supabase.js","status","-o","env"], {encoding:"utf8"});
  const env = Object.fromEntries([...output.matchAll(/^(\w+)="([^"]*)"\r?$/gm)].map(([,k,v])=>[k,v]));
  expect(env.API_URL).toBe("http://127.0.0.1:56321");
  return createClient(env.API_URL,env.SECRET_KEY || env.SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
}

async function login(page: Page, account: {email: string; password: string}) {
  await page.getByLabel("Email", {exact:true}).fill(account.email);
  await page.getByLabel("Password", {exact:true}).fill(account.password);
}

test("gestione paziente e invito monouso tra due sessioni", async ({page,browser,request}, info) => {
  test.setTimeout(90000);
  page.setDefaultTimeout(7000);
  const admin = localAdmin();
  const id = randomUUID();
  const therapist = {email: "staff-" + id + "@example.test", password:randomUUID()};
  const register = info.project.name === "desktop";
  const patient = register ? {email: "patient-"+id+"@example.test", password:randomUUID()}
    : JSON.parse(readFileSync(".local-accounts.json","utf8")).patient;
  const { data: {user}, error } = await admin.auth.admin.createUser({...therapist,email_confirm:true});
  if (error || !user) throw new Error("Creazione fixture locale fallita");
  const guest = await browser.newPage({viewport:page.viewportSize()});
  try {
    await admin.from("practices").insert({id,name:"Studio Prova"}).throwOnError();
    await admin.from("practice_memberships").insert({practice_id:id,user_id:user.id,role:"therapist"}).throwOnError();
    await page.goto("/area/accesso");
    await login(page,therapist);
    const click = (name:string) => page.getByRole("button",{name,exact:true}).click();
    await click("Accedi");
    await page.getByText(/Studio Prova/).click();
    await expect(page.getByText("Nessun paziente")).toBeVisible();
    await click("Nuovo paziente");
    const dialog = page.getByRole("dialog");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await click("Nuovo paziente");
    await dialog.getByLabel("Nome e cognome").fill("Paola Test");
    await dialog.getByLabel("Email del paziente").fill(patient.email);
    await click("Aggiungi paziente");
    const row = page.getByRole("article");
    await expect(row).toContainText("Paola Test");
    await click("Modifica");
    await dialog.getByLabel("Nome e cognome").fill("Paola Rossi");
    await click("Salva modifiche");
    await expect(row).toContainText("Paola Rossi");
    const search = page.getByLabel("Cerca paziente");
    await search.fill("Nessuna corrispondenza");
    await expect(row).toHaveCount(0);
    await search.fill("rossi");
    await click("Archivia");
    await click("Archivia paziente");
    await expect(row).toHaveCount(0);
    await page.getByRole("combobox",{name:"Stato"}).selectOption("Archiviato");
    await click("Ripristina");
    await click("Ripristina paziente");
    async function invite() {
      await click("Crea invito");
      await click("Genera link e QR");
      const input = dialog.getByLabel("Link personale");
      await expect(input).toHaveValue(/\/area\/invito#[a-f0-9]{64}$/);
      await expect(dialog.locator("svg").last()).toBeVisible();
      const url = await input.inputValue();
      await click("Chiudi");
      return url;
    }
    const revoked = await invite();
    await click("Revoca invito");
    await dialog.getByRole("button",{name:"Revoca invito"}).click();
    await guest.goto(revoked);
    if (register) await guest.getByRole("button",{name:"Non ho un account"}).click();
    await login(guest,patient);
    await guest.getByRole("button",{name:register ? "Crea account" : "Accedi e accetta"}).click();
    await expect(guest.getByText(/Invito non valido/)).toBeVisible();
    const url = await invite();
    await guest.goto(url);
    await guest.reload();
    await login(guest,therapist);
    await guest.getByRole("button",{name:"Accedi e accetta"}).click();
    await expect(guest.getByText(/Invito non valido/)).toBeVisible();
    await guest.reload();
    if (register) {
      await guest.getByRole("button",{name:"Non ho un account"}).click();
      await login(guest,patient);
      await guest.getByRole("button",{name:"Crea account"}).click();
      await expect(guest.getByText(/Controlla la tua posta/)).toBeVisible();
      const inbox = "http://127.0.0.1:56324/api/v1";
      const search = async () => (await (await request.get(inbox+"/search",{
        params:{ query: "to:"+patient.email }
      })).json()).messages[0]?.ID;
      await expect.poll(search).toBeTruthy();
      const message = await (await request.get(inbox+"/message/"+await search())).json();
      const href = message.HTML.match(/href="([^"]+\/verify\?[^"]+)"/)?.[1]?.replaceAll("&amp;","&");
      if (!href || new URL(href).origin !== "http://127.0.0.1:56321") throw new Error("Conferma locale assente");
      const confirmation = await request.get(href,{maxRedirects:0});
      expect(confirmation.status()).toBe(303);
      await guest.reload();
    }
    await login(guest,patient);
    await guest.getByRole("button",{name:"Accedi e accetta"}).click();
    await expect(guest.getByText("Fisioterapisti associati · 1")).toBeVisible();
    await expect(guest.getByRole("button",{name:"Nuovo paziente"})).toHaveCount(0);
    await guest.goto(url);
    await guest.getByRole("button",{name:"Accetta invito",exact:true}).click();
    await expect(guest.getByText(/Invito non valido/)).toBeVisible();
    await page.reload();
    await expect(row).toContainText("Collegato");
    await expect(page.getByText("Pazienti assegnati · 1")).toBeVisible();
  } finally {
    await guest.close();
    await admin.from("practice_memberships").delete().eq("practice_id",id).throwOnError();
    await admin.from("practices").delete().eq("id",id).throwOnError();
    await admin.auth.admin.deleteUser(user.id);
    if (register) {
      const { data } = await admin.auth.admin.listUsers({perPage:1000});
      const fixture = data.users.find(account=>account.email===patient.email);
      if (fixture) await admin.auth.admin.deleteUser(fixture.id);
    }
  }
});
