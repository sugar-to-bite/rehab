import { expect, type Page } from "@playwright/test";
import type { IntakeStep } from "../fixtures/valutazione-meniscale";

export async function fillMeniscusAssessment(page: Page, steps: IntakeStep[]) {
  await page.getByRole("button", { name: "Valutazioni", exact: true }).click();
  await page.getByRole("button", { name: "Apri valutazione meniscale", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Valutazione meniscale · prova", exact: true });
  await expect(dialog).toBeVisible();
  for (const step of steps) {
    await dialog.getByRole("navigation", { name: "Passaggi della valutazione" })
      .getByRole("button", { name: new RegExp(step.title + "$", "u") }).click();
    await expect(dialog.getByRole("heading", { name: step.title, exact: true })).toBeVisible();
    // I name pubblici dei campi sono stabili anche se cambiano etichette o CSS.
    // L'ordine della fixture segue le dipendenze: prima selezione, poi dettaglio.
    for (const [name, value] of Object.entries(step.values)) {
      const field = dialog.locator(`[name="${name}"]`);
      await expect(field).toBeVisible();
      if (await dialog.locator(`select[name="${name}"]`).count()) await field.selectOption(value);
      else await field.fill(value);
      await expect(field).toHaveValue(value);
    }
    const names = await dialog.locator("input[name], select[name], textarea[name]")
      .evaluateAll(fields => fields.map(field => field.getAttribute("name")));
    // Un nuovo campo o un ramo cambiato richiede un aggiornamento esplicito del caso.
    expect(names.sort(), `Campi del passaggio ${step.title}`).toEqual(Object.keys(step.values).sort());
  }
  await dialog.getByRole("button", { name: "Verifica completezza", exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "Riepilogo della valutazione", exact: true })).toBeVisible();
  await expect(dialog.getByText(/^I campi previsti sono compilati\./)).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Dati mancanti e verifiche", exact: true })).toHaveCount(0);
  await dialog.getByText("Rileggi tutte le risposte", { exact: true }).click();
  await expect(dialog.getByText("Non compilato", { exact: true })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "Salva bozza", exact: true })).toBeEnabled();
  await expect(dialog.getByRole("button", { name: "Approva e pubblica", exact: true })).toHaveCount(0);
  return dialog;
}
