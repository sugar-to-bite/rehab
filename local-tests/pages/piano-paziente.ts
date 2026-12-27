import { expect, type Page } from "@playwright/test";
import { planCase } from "../fixtures/piano-paziente";

// Adattatore del flusso attuale. Dopo il cambio UI aggiornare qui i comandi.
export class PianoPaziente {
  constructor(private readonly page: Page) {}

  async login(account: { email: string; password: string }, studio: string) {
    await this.page.goto("/area/accesso");
    await this.page.getByLabel("Email", { exact: true }).fill(account.email);
    await this.page.getByLabel("Password", { exact: true }).fill(account.password);
    await this.page.getByRole("button", { name: "Accedi", exact: true }).click();
    await expect(this.page.getByRole("heading", { name: "I tuoi studi", exact: true })).toBeVisible();
    await this.page.goto(`/area/${studio}`);
  }

  async createPatient() {
    await this.page.getByRole("button", { name: "Nuovo paziente", exact: true }).click();
    const dialog = this.page.getByRole("dialog", { name: "Nuovo paziente", exact: true });
    await dialog.getByLabel("Nome e cognome").fill(planCase.patient.name);
    await dialog.getByLabel("Email del paziente").fill(planCase.patient.email);
    await dialog.getByRole("button", { name: "Aggiungi paziente", exact: true }).click();
    await expect(dialog).toBeHidden();
  }

  async openPatient(studio: string, card: string) {
    await this.page.goto(`/area/${studio}/pazienti/${card}`);
    await expect(this.page.getByRole("heading", { name: planCase.patient.name, exact: true })).toBeVisible();
  }

  async prepareExercises(missingNames: string[]) {
    await this.page.getByRole("button", { name: "Esercizi", exact: true }).click();
    for (const exercise of planCase.exercises.filter(item => missingNames.includes(item.name))) {
      await this.page.getByRole("button", { name: "Nuovo esercizio", exact: true }).click();
      const dialog = this.page.getByRole("dialog", { name: "Nuovo esercizio", exact: true });
      await dialog.getByLabel("Nome esercizio").fill(exercise.name);
      await dialog.getByLabel("Istruzioni", { exact: true }).fill(exercise.instructions);
      await dialog.getByRole("button", { name: "Salva", exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(this.page.getByRole("heading", { name: exercise.name, exact: true })).toBeVisible();
    }
  }

  async fillPlan(existing: boolean, starts: string) {
    await this.page.getByRole("button", { name: "Piano", exact: true }).click();
    const action = existing ? "Modifica" : "Nuovo piano";
    await this.page.getByRole("button", { name: action, exact: true }).click();
    const dialog = this.page.getByRole("dialog", { name: action, exact: true });
    await expect(dialog).toContainText(planCase.patient.name);
    if (existing) await expect(dialog.getByLabel("Obiettivo", { exact: true })).toHaveValue(planCase.objective);
    // Solo la bozza dedicata al test, già verificata dal chiamante.
    const remove = dialog.getByRole("button", { name: "Rimuovi", exact: true });
    while (await remove.count()) await remove.last().click();
    await dialog.getByLabel("Obiettivo", { exact: true }).fill(planCase.objective);
    await dialog.getByLabel("Fase", { exact: true }).fill(planCase.phase);
    await dialog.getByLabel("Inizio", { exact: true }).fill(starts);
    await dialog.getByRole("combobox", { name: /^Settimane/ }).selectOption(String(planCase.weeks));
    await dialog.getByLabel("Precauzioni e limitazioni").fill(planCase.restrictions);
    for (const [index, exercise] of planCase.exercises.entries()) {
      await dialog.getByLabel("Aggiungi esercizio").selectOption({ label: exercise.name });
      for (const [label, value] of [
        ["Serie", exercise.sets], ["Ripetizioni", exercise.reps],
        ["Durata (s)", exercise.seconds], ["Recupero (s)", exercise.rest],
        ["Carico", exercise.load], ["Note per il paziente", exercise.notes],
      ] as const) {
        const role = typeof value === "number" ? "spinbutton" : "textbox";
        await dialog.getByRole(role, { name: label, exact: true }).nth(index).fill(value === 0 ? "" : String(value));
      }
      for (const day of exercise.days) {
        const week = Math.floor(day / 7) + 1;
        const group = dialog.getByRole("group", { name: new RegExp(`^Settimana ${week} ·`) }).nth(index);
        const days = group.getByRole("button");
        await expect(days).toHaveCount(7);
        await days.nth(day % 7).click();
        await expect(days.nth(day % 7)).toHaveAttribute("aria-pressed", "true");
      }
    }
    // Non selezionare la verifica clinica e non pubblicare.
    await expect(dialog.getByRole("checkbox")).toHaveCount(0);
    await expect(dialog.getByRole("button", { name: "Approva e pubblica", exact: true })).toBeDisabled();
    return dialog;
  }
}
