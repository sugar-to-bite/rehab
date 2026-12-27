import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => { await page.goto("/prova-valutazione"); });

test("si apre nella sezione Valutazioni, con campi vuoti e senza pubblicazione", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Valutazioni", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Apri valutazione meniscale" }).click();
  const dialog = page.getByRole("dialog", { name: "Valutazione meniscale · prova", exact: true });
  await expect(dialog.getByLabel("Ginocchio interessato", { exact: false })).toHaveValue("");
  await expect(dialog.getByLabel("Procedure associate", { exact: false })).toHaveValue("");
  await expect(dialog.getByRole("button", { name: "Approva e pubblica" })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "Genera bozza del programma" })).toHaveCount(0);
  await dialog.getByLabel("Procedure associate", { exact: false }).selectOption("present");
  await expect(dialog.getByLabel("Quali procedure o lesioni associate?", { exact: false })).toBeVisible();
  await dialog.getByLabel("Quali procedure o lesioni associate?", { exact: false }).fill("Procedura fittizia da verificare");
  await dialog.getByLabel("Procedure associate", { exact: false }).selectOption("absent");
  await expect(dialog.getByLabel("Quali procedure o lesioni associate?", { exact: false })).toHaveCount(0);
  await dialog.getByLabel("Procedure associate", { exact: false }).selectOption("present");
  await expect(dialog.getByLabel("Quali procedure o lesioni associate?", { exact: false })).toHaveValue("");
});

test("salva una bozza incompleta, la recupera e la tiene separata dalla cartella clinica", async ({ page }) => {
  let posts = 0;
  page.on("request", request => { if (request.method() === "POST") posts++; });
  await page.getByRole("button", { name: "Apri valutazione meniscale" }).click();
  await page.getByLabel("Ginocchio interessato", { exact: false }).selectOption("left");
  await page.getByRole("button", { name: "Salva bozza", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Bozza di prova salvata");
  await page.reload();
  await page.getByRole("button", { name: "Apri valutazione meniscale" }).click();
  await expect(page.getByLabel("Ginocchio interessato", { exact: false })).toHaveValue("left");
  expect(posts).toBe(0);
  const other = await page.context().browser()!.newContext();
  try {
    const isolated = await other.newPage();
    await isolated.goto(page.url());
    await isolated.getByRole("button", { name: "Apri valutazione meniscale" }).click();
    await expect(isolated.getByLabel("Ginocchio interessato", { exact: false })).toHaveValue("");
  } finally { await other.close(); }
});

test("il riepilogo segnala lacune e torna al campo richiesto", async ({ page }) => {
  await page.getByRole("button", { name: "Apri valutazione meniscale" }).click();
  await page.getByRole("button", { name: "Verifica completezza" }).click();
  await expect(page.getByRole("heading", { name: "Riepilogo della valutazione" })).toBeVisible();
  await expect(page.getByText("Generazione del programma non attiva", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Ginocchio interessato: da compilare/ }).click();
  await expect(page.getByLabel("Ginocchio interessato", { exact: false })).toBeFocused();
  await expect(page.getByLabel("Ginocchio interessato", { exact: false })).toHaveAttribute("aria-invalid", "true");
});

test("annulla e Escape proteggono anche le modifiche a una select", async ({ page }) => {
  await page.getByRole("button", { name: "Apri valutazione meniscale" }).click();
  await page.getByLabel("Ginocchio interessato", { exact: false }).selectOption("right");
  await page.keyboard.press("Escape");
  const discard = page.getByRole("dialog", { name: "Scartare le modifiche?" });
  await expect(discard).toBeVisible();
  await discard.getByRole("button", { name: "Continua a modificare" }).click();
  await expect(page.getByLabel("Ginocchio interessato", { exact: false })).toHaveValue("right");
  await page.getByRole("button", { name: "Annulla", exact: true }).click();
  await discard.getByRole("button", { name: "Scarta modifiche" }).click();
  await expect(page.getByRole("dialog", { name: "Valutazione meniscale · prova", exact: true })).toBeHidden();
  await expect(page.getByRole("button", { name: "Apri valutazione meniscale" })).toBeFocused();
});

test("i sei passaggi rimangono utilizzabili senza scorrimento orizzontale", async ({ page }) => {
  await page.getByRole("button", { name: "Apri valutazione meniscale" }).click();
  const dialog = page.getByRole("dialog", { name: "Valutazione meniscale · prova", exact: true });
  for (const step of ["Intervento", "Screening", "Protezioni", "Valutazione", "Obiettivi", "Riepilogo"]) {
    await dialog.getByRole("navigation").getByRole("button", { name: new RegExp(step + "$") }).click();
    expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  }
});
