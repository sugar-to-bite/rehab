import { expect, test, type Page } from "@playwright/test";

function demo(page: Page) {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const click = async (...names: string[]) => {
    for (const name of names) await button(name).click();
  };
  const approval = page.getByRole("checkbox", { name: /^Ho verificato/ });
  const publish = async () => {
    await expect(button("Approva e pubblica")).toBeDisabled();
    await approval.check();
    await click("Approva e pubblica");
  };
  return { button, click, approval, publish, start: page.getByLabel("Inizio della settimana") };
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Apri la demo" }).click();
  await expect(page).toHaveURL(/\/demo\/menisco$/);
  await expect(page.getByText("Nessun piano", { exact: true })).toBeVisible();
});

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map(error => error.message)).toEqual([]);
});

test("scheda clinica, annullamento, salvataggio e ripristino", async ({ page }) => {
  const { click } = demo(page);
  const age = page.getByLabel("Età", { exact: true });
  await click("Modifica");
  await age.fill("35 anni");
  await click("Annulla");
  await expect(page.getByText("34 anni")).toBeVisible();
  await click("Modifica");
  await age.fill("35 anni");
  await click("Salva revisione");
  await page.reload();
  await expect(page.getByText("35 anni")).toBeVisible();
  await click("Avanzamento");
  await expect(page.getByText("Protezione della riparazione").first()).toBeVisible();
  await click("Ripristina demo", "Quadro clinico");
  await expect(page.getByText("34 anni")).toBeVisible();
});

test("chiusura del popup, bozza privata e calendario a cavallo d’anno", async ({ page }) => {
  const { click, button, approval, publish, start } = demo(page);
  await click("Info piano", "Crea piano");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await click("Crea piano");
  await approval.check();
  await start.fill("2026-12-29");
  await expect(approval).not.toBeChecked();
  await page.getByRole("checkbox", { name: /30 dic/ }).check();
  await click("Salva bozza", "Paziente");
  await expect(page.getByRole("heading", { name: /sta preparando/ })).toBeVisible();
  await expect(button("Invia feedback")).toHaveCount(0);
  await click("Fisioterapista", "Info piano");
  await publish();
  await click("Paziente", "Calendario");
  await expect(page.getByRole("heading", { name: /29 dic 2026.*4 gen 2027/ })).toBeVisible();
  await expect(page.getByText("Esercizi", { exact: true })).toHaveCount(5);
  await expect(page.getByText("Riposo", { exact: true })).toHaveCount(2);
});

test("pubblicazione diretta, feedback obbligatorio e storico dopo due ricaricamenti", async ({ page }) => {
  const { click, button, publish } = demo(page);
  await click("Esercizi settimana", "Crea piano");
  await publish();
  await click("Paziente", "Oggi");
  await expect(page.getByText("Sessione dimostrativa")).toBeVisible();
  const exercise = page.getByRole("article");
  await expect(exercise).toHaveCount(3);
  await exercise.nth(0).getByLabel("Esito").selectOption({ label: "Saltato" });
  await click("Invia feedback");
  await expect(page.getByText(/Indica il motivo/)).toBeVisible();
  await page.getByLabel(/Motivo dello stop/).fill("Attrezzatura assente");
  await exercise.nth(1).getByLabel("Difficoltà").selectOption({ label: "Difficile" });
  await exercise.nth(1).getByLabel("Dolore durante").selectOption("3");
  await exercise.nth(2).getByLabel("Difficoltà").selectOption({ label: "Facile" });
  await page.getByLabel("Dolore dopo").selectOption("4");
  await click("Invia feedback", "Fisioterapista");
  for (let i = 0; i < 2; i++) {
    await expect(button("Feedback 1")).toBeVisible();
    await page.reload();
  }
  await click("Feedback 1");
  const session = page.getByRole("article");
  for (const text of ["Sessione · piano v1", "Attrezzatura assente", "Saltato", "Adeguata",
    "Difficile", "Facile", "dolore 3/10", "Dolore dopo 4/10"]) {
    await expect(session.getByText(text, { exact: true })).toBeVisible();
  }
  await click("Ripristina demo");
  await expect(button("Feedback 0")).toBeVisible();
  await click("Paziente");
  await expect(button("Invia feedback")).toHaveCount(0);
});

test("la revisione sostituisce piano ed esercizi solo dopo la pubblicazione", async ({ page }) => {
  const { click, publish, start } = demo(page);
  await click("Info piano", "Crea piano");
  await start.fill("2027-01-05");
  await publish();
  await click("Esercizi settimana", "Modifica");
  await page.getByLabel("Serie", { exact: true }).first().fill("7");
  await click("Salva bozza", "Info piano", "Modifica");
  await start.fill("2027-01-12");
  await page.getByLabel("Fase iniziale").fill("Revisione di prova");
  await click("Salva bozza");
  await expect(page.getByText(/La nuova versione sostituirà/)).toBeVisible();
  await click("Paziente", "Il mio piano");
  await expect(page.getByText("Revisione di prova")).toHaveCount(0);
  await click("Calendario");
  await expect(page.getByRole("heading", { name: /5.*11 gen 2027/ })).toBeVisible();
  await click("Fisioterapista", "Info piano");
  await publish();
  await click("Log modifiche");
  await expect(page.getByText("Pubblicata la versione 2 del piano.")).toBeVisible();
  await click("Paziente", "Il mio piano");
  await expect(page.getByRole("heading", { name: "Revisione di prova" })).toBeVisible();
  await click("Calendario");
  await expect(page.getByRole("heading", { name: /12.*18 gen 2027/ })).toBeVisible();
  await click("Oggi");
  await expect(page.getByRole("article").first()).toContainText("7 × 10");
});
