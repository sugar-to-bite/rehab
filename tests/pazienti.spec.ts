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

test("gestione paziente e invito monouso tra due sessioni", async ({
  page,
  browser,
  request,
}, info) => {
  test.setTimeout(90000);
  page.setDefaultTimeout(7000);
  const admin = localAdmin();
  const id = randomUUID();
  const therapist = {
    email: "staff-" + id + "@example.test",
    password: randomUUID(),
  };
  const register = info.project.name === "desktop";
  const patient = register
    ? { email: "patient-" + id + "@example.test", password: randomUUID() }
    : JSON.parse(readFileSync(".local-accounts.json", "utf8")).patient;
  const {
    data: { user },
    error,
  } = await admin.auth.admin.createUser({ ...therapist, email_confirm: true });
  if (error || !user) throw new Error("Creazione fixture locale fallita");
  const guest = await browser.newPage({ viewport: page.viewportSize() });
  try {
    await admin
      .from("practices")
      .insert({ id, name: "Studio Prova" })
      .throwOnError();
    await admin
      .from("practice_memberships")
      .insert({ practice_id: id, user_id: user.id, role: "therapist" })
      .throwOnError();
    await page.goto("/area/accesso");
    await login(page, therapist);
    const click = (name: string) =>
      page.getByRole("button", { name, exact: true }).click();
    await click("Accedi");
    await page.getByText(/Studio Prova/).click();
    await expect(page.getByText("Nessun paziente")).toBeVisible();
    await click("Nuovo paziente");
    const dialog = page.getByRole("dialog");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await click("Nuovo paziente");
    await dialog.getByLabel("Nome e cognome").fill("Paola Test");
    const email = dialog.getByLabel("Email del paziente");
    await email.fill("invalida");
    await click("Aggiungi paziente");
    await expect(email).toBeFocused();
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
    await click("Azzera filtri");
    await expect(row).toHaveCount(1);
    await search.fill("rossi");
    await click("Archivia");
    await click("Archivia paziente");
    await expect(row).toHaveCount(0);
    await page
      .getByRole("combobox", { name: "Stato" })
      .selectOption("Archiviato");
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
    await dialog.getByRole("button", { name: "Revoca invito" }).click();
    await guest.goto(revoked);
    if (register)
      await guest.getByRole("button", { name: "Non ho un account" }).click();
    await login(guest, patient);
    await guest
      .getByRole("button", {
        name: register ? "Crea account" : "Accedi e accetta",
      })
      .click();
    await expect(guest.getByText(/Invito non valido/)).toBeVisible();
    const url = await invite();
    await guest.goto(url);
    await guest.reload();
    await login(guest, therapist);
    await guest.getByRole("button", { name: "Accedi e accetta" }).click();
    await expect(guest.getByText(/Invito non valido/)).toBeVisible();
    await guest.reload();
    if (register) {
      await guest.getByRole("button", { name: "Non ho un account" }).click();
      await login(guest, patient);
      await guest.getByRole("button", { name: "Crea account" }).click();
      await expect(guest.getByText(/Controlla la tua posta/)).toBeVisible();
      const inbox = "http://127.0.0.1:56324/api/v1";
      const search = async () =>
        (
          await (
            await request.get(inbox + "/search", {
              params: { query: "to:" + patient.email },
            })
          ).json()
        ).messages[0]?.ID;
      await expect.poll(search).toBeTruthy();
      const message = await (
        await request.get(inbox + "/message/" + (await search()))
      ).json();
      const href = message.HTML.match(
        /href="([^"]+\/verify\?[^"]+)"/,
      )?.[1]?.replaceAll("&amp;", "&");
      if (!href || new URL(href).origin !== "http://127.0.0.1:56321")
        throw new Error("Conferma locale assente");
      const confirmation = await request.get(href, { maxRedirects: 0 });
      expect(confirmation.status()).toBe(303);
      await guest.reload();
    }
    await login(guest, patient);
    await guest.getByRole("button", { name: "Accedi e accetta" }).click();
    await expect(guest.getByText("Fisioterapisti associati · 1")).toBeVisible();
    await expect(
      guest.getByRole("button", { name: "Nuovo paziente" }),
    ).toHaveCount(0);
    await guest.goto(url);
    await guest
      .getByRole("button", { name: "Accetta invito", exact: true })
      .click();
    await expect(guest.getByText(/Invito non valido/)).toBeVisible();
    await page.reload();
    await expect(row).toContainText("Collegato");
    await expect(page.getByText("Pazienti assegnati · 1")).toBeVisible();
  } finally {
    await guest.close();
    await admin
      .from("practice_memberships")
      .delete()
      .eq("practice_id", id)
      .throwOnError();
    await admin.from("practices").delete().eq("id", id).throwOnError();
    await admin.auth.admin.deleteUser(user.id);
    if (register) {
      const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
      const fixture = data.users.find(
        (account) => account.email === patient.email,
      );
      if (fixture) await admin.auth.admin.deleteUser(fixture.id);
    }
  }
});

test("piani manuali e isolamento nello stesso studio", async ({
  page,
  browser,
}) => {
  test.setTimeout(120000);
  const admin = localAdmin(),
    id = randomUUID(),
    users: string[] = [];
  const pages = [
    page,
    ...(await Promise.all(
      [1, 2, 3].map(() => browser.newPage({
        viewport: page.viewportSize(),
        isMobile: page.viewportSize()!.width < 500,
        hasTouch: page.viewportSize()!.width < 500,
      })),
    )),
  ];
  const [, second, patient, other] = pages;
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const dialog = page.getByRole("dialog");
  async function submit(name = "Salva") {
    await dialog.getByRole("button", { name, exact: true }).click();
    await expect(dialog).toBeHidden();
  }
  try {
    await admin
      .from("practices")
      .insert({ id, name: "Studio Piano" })
      .throwOnError();
    const accounts = pages.map((_, i) => ({
      email: "plan" + i + "-" + id + "@example.test",
      password: randomUUID(),
    }));
    for (const account of accounts) {
      const { data, error } = await admin.auth.admin.createUser({
        ...account,
        email_confirm: true,
      });
      if (error) throw error;
      users.push(data.user.id);
    }
    await admin
      .from("practice_memberships")
      .insert(
        users.map((user_id, i) => ({
          practice_id: id,
          user_id,
          role: i < 2 ? "therapist" : "patient",
        })),
      )
      .throwOnError();
    await admin
      .from("care_assignments")
      .insert(
        [0, 1].map((i) => ({
          practice_id: id,
          therapist_id: users[i],
          patient_id: users[i + 2],
        })),
      )
      .throwOnError();
    await Promise.all(
      pages.map(async (p, i) => {
        await p.goto("/area/accesso");
        await login(p, accounts[i]);
        await p.getByRole("button", { name: "Accedi" }).click();
        await p.getByText(/Studio Piano/).click();
        await p.waitForURL("**/area/" + id);
      }),
    );
    const open = (p: Page) =>
      p.getByRole("link", { name: "Apri scheda" }).click();
    await open(page);
    await click("Valutazioni");
    await click("Nuova valutazione");
    await dialog.getByLabel("Valutazione clinica").fill("Da scartare");
    await click("Annulla");
    await click("Continua a modificare");
    await expect(dialog.getByLabel("Valutazione clinica")).toHaveValue("Da scartare");
    await page.keyboard.press("Escape");
    await click("Scarta modifiche");
    await expect(page.getByRole("button", { name: "Nuova valutazione" })).toBeFocused();
    await click("Nuova valutazione");
    await expect(dialog.getByLabel("Valutazione clinica")).toHaveValue("");
    await dialog
      .getByLabel("Valutazione clinica")
      .fill("Valutazione riservata");
    await dialog.getByLabel("Note private").fill("Solo titolare");
    // Trattieni la risposta per controllare anche il caso di rete lenta.
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route(page.url(), async route => {
      if (route.request().method() === "POST") await gate;
      await route.continue();
    }, { times: 1 });
    try {
      await dialog.getByRole("button", { name: "Salva", exact: true }).click();
      const saving = dialog.locator('button[aria-busy="true"]');
      await expect(saving.getByRole("status")).toHaveText("Salvataggio…");
      await expect(saving).toBeDisabled();
      await expect(saving).toHaveAttribute("aria-busy", "true");
    } finally { release(); }
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Solo titolare")).toBeVisible();
    await click("Esercizi");
    await click("Nuovo esercizio");
    await dialog.getByLabel("Nome esercizio").fill("Movimento A");
    await dialog.getByLabel("Istruzioni").fill("Prima istruzione");
    await submit();
    await click("Piano");
    await click("Nuovo piano");
    const recipient = page.locator("h1").first();
    const code = await page.getByText(/^Scheda [a-f0-9]{8}$/).innerText();
    const context = (version: number) => expect(dialog.getByRole("checkbox"))
      .toHaveAccessibleDescription(new RegExp(code + " · v" + version + "$"));
    await context(1);
    await expect(dialog).toContainText(await recipient.innerText());
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
    const offset = (days: number) => new Date(Date.parse(today) + days * 86400000).toISOString().slice(0, 10);
    await dialog.getByLabel("Inizio").fill(offset(-7));
    await dialog.getByLabel("Obiettivo").fill("Prima fase");
    await dialog.getByLabel("Fase", { exact: true }).fill("A");
    await dialog.getByLabel("Settimane").selectOption("2");
    await dialog.getByLabel("Inizio").fill("2026-12-29");
    const addExercise = dialog.getByLabel("Aggiungi esercizio");
    for (let i = 0; i < 3; i++) await addExercise.selectOption({ label: "Movimento A" });
    await expect(dialog.getByRole("group", { name: /Settimana 1.*2026.*2027/ })).toHaveCount(3);
    await expect(dialog.getByRole("group", { name: /Settimana 2.*2027/ })).toHaveCount(3);
    const reps = dialog.getByLabel("Ripetizioni", { exact: true });
    await reps.first().fill("4");
    await reps.last().fill("6");
    await click("Salva bozza");
    await expect(reps.nth(1)).toBeFocused();
    await expect(reps.nth(1)).toHaveAccessibleDescription(/Esercizio 2.*Movimento A/);
    await reps.nth(1).fill("5");
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    await expect(reps.first()).toHaveValue("4");
    await expect(reps.last()).toHaveValue("6");
    await dialog.getByRole("button", { name: "Chiudi", exact: true }).click();
    await click("Continua a modificare");
    await expect(reps.nth(1)).toHaveValue("5");
    for (let i = 0; i < 3; i++) await dialog.getByRole("button", { name: "Rimuovi" }).last().click();
    await dialog.getByLabel("Inizio").fill(offset(-7));
    await dialog
      .getByLabel("Aggiungi esercizio")
      .selectOption({ label: "Movimento A" });
    await dialog.getByLabel("Ripetizioni").fill("5");
    await dialog.locator("[aria-pressed]").first().click();
    await click("Ripeti la prima settimana su tutte");
    const days = dialog.locator("[aria-pressed]");
    await days.nth(7).click();
    await days.nth(8).click();
    const repeat = "Ripeti la prima settimana su tutte";
    page.once("dialog", d => d.dismiss());
    await click(repeat);
    await expect(days.nth(8)).toHaveAttribute("aria-pressed", "true");
    await dialog.getByRole("checkbox").check();
    page.once("dialog", d => d.accept());
    await click(repeat);
    await expect(days.nth(7)).toHaveAttribute("aria-pressed", "true");
    await expect(days.nth(8)).toHaveAttribute("aria-pressed", "false");
    await expect(dialog.getByRole("checkbox")).not.toBeChecked();
    expect(await dialog.evaluate(d => d.scrollWidth - d.clientWidth)).toBe(0);
    await expect(dialog.getByText(/2 sedute/)).toBeVisible();
    await submit("Salva bozza");
    await patient.reload();
    await expect(patient.getByText("Nessun piano pubblicato")).toBeVisible();
    await expect(patient.getByText(/Se lo aspettavi/)).toBeVisible();
    await click("Modifica");
    const publish = dialog.getByRole("button", { name: "Approva e pubblica" });
    await expect(publish).toBeDisabled();
    const approval = dialog.getByRole("checkbox");
    await approval.check();
    await dialog.getByLabel("Serie").fill("3");
    await expect(publish).toBeDisabled();
    await approval.check();
    await submit("Approva e pubblica");
    await open(second);
    await second.getByRole("button", { name: "Esercizi", exact: true }).click();
    await expect(second.getByText("Libreria personale")).toBeVisible();
    await expect(second.getByText("Movimento A")).toHaveCount(0);
    await second.goto(page.url());
    await expect(second.locator("body")).not.toContainText("Prima fase");
    await expect(
      second.getByRole("button", { name: "Piano", exact: true }),
    ).toHaveCount(0);
    await other.reload();
    await expect(other.getByText("Nessun piano pubblicato")).toBeVisible();
    await click("Esercizi");
    await click("Modifica");
    await dialog.getByLabel("Istruzioni").fill("Nuova istruzione");
    await submit();
    await click("Piano");
    await click("Modifica");
    await dialog.getByLabel("Obiettivo").fill("Seconda fase");
    await submit("Salva bozza");
    await patient.reload();
    const daily = patient.getByRole("article");
    await expect(daily.getByText("Prima fase")).toBeVisible();
    await expect(daily.getByText("Movimento A")).toBeInViewport();
    await expect(daily).toContainText("3 serie × 5 rip.");
    await expect(patient.locator("details[open] summary")).toContainText("Settimana 2");
    expect(await patient.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    const instructions = daily.getByRole("link", { name: "Istruzioni per Movimento A" });
    if (page.viewportSize()!.width < 500) await instructions.tap();
    else await instructions.click();
    await expect(patient.getByText("Prima istruzione")).toBeInViewport();
    await expect(patient.getByText("Prima istruzione")).toBeVisible();
    await expect(patient.locator("body")).not.toContainText("Solo titolare");
    await expect(patient.locator("body")).not.toContainText("Seconda fase");
    await click("Modifica");
    await context(2);
    await approval.check();
    await submit("Approva e pubblica");
    for (const [name, text] of [
      ["Sospendi", "Piano sospeso"],
      ["Riprendi", "Seconda fase"],
      ["Chiudi piano", "Nessun piano pubblicato"],
    ]) {
      await click(name);
      if (name === "Chiudi piano") {
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await click(name);
        await click("Annulla");
        await expect(dialog).toBeHidden();
        await click(name);
        await submit("Chiudi definitivamente");
      } else await submit("Conferma");
      await patient.reload();
      await expect(patient.getByText(text).first()).toBeVisible();
      if (name === "Sospendi") await expect(patient.getByText(/quando riprendere/)).toBeVisible();
    }
    await click("Storico");
    await expect(page.getByText(/Pubblicazione v2/)).toBeVisible();
    await page.locator("summary").filter({ hasText: "Prima fase" }).click();
    await click("Duplica");
    await context(1);
    await expect(dialog.getByLabel("Obiettivo")).toHaveValue("Prima fase");
    await submit("Salva bozza");
    await click("Piano");
    await expect(page.getByText("Prima fase")).toBeVisible();
  } finally {
    await Promise.all(pages.slice(1).map((p) => p.close()));
    await admin
      .from("practice_memberships")
      .delete()
      .eq("practice_id", id)
      .throwOnError();
    await admin.from("practices").delete().eq("id", id).throwOnError();
    for (const uid of users) await admin.auth.admin.deleteUser(uid);
  }
});
