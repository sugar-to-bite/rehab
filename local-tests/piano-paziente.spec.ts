import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { planCase } from "./fixtures/piano-paziente";
import { PianoPaziente } from "./pages/piano-paziente";

test("compila e salva la bozza del piano di Andrea Test Playwright", async ({ page }, info) => {
  const env = Object.fromEntries(readFileSync(".env.local", "utf8").split(/\r?\n/)
    .map(line => line.match(/^([A-Z_]+)=(.*)$/))
    .filter((match): match is RegExpMatchArray => !!match)
    .map(match => [match[1], match[2].trim().replace(/^(['"])(.*)\1$/, "$2")]));
  expect(env.SUPABASE_URL, "Richiede Supabase locale; non usare un progetto online").toBe("http://127.0.0.1:56321");
  const accounts = JSON.parse(readFileSync(".local-accounts.json", "utf8"));
  expect(accounts.therapist.email).toMatch(/@example\.test$/);
  expect(accounts.first).toMatch(/^[a-f0-9-]{36}$/);
  const db = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // API solo per identificazione e verifica. Compilazione e salvataggi passano dalla UI.
  const { data: auth, error } = await db.auth.signInWithPassword(accounts.therapist);
  if (error || !auth.user) throw new Error("Accesso locale non riuscito; verificare Supabase e .local-accounts.json.");
  try {
    const studio = accounts.first as string;
    const owner = auth.user.id;
    const readCard = async () => (await db.from("patient_cards")
      .select("id,full_name,archived,patient_id").eq("practice_id", studio).eq("therapist_id", owner)
      .eq("email", planCase.patient.email).maybeSingle().throwOnError()).data;
    let card = await readCard();
    if (card) {
      expect(card.full_name).toBe(planCase.patient.name);
      expect(card.archived, "La scheda di test è archiviata: non verrà ripristinata automaticamente").toBe(false);
      expect(card.patient_id, "La scheda di test deve restare senza account paziente collegato").toBeNull();
    }
    const ui = new PianoPaziente(page);
    await ui.login(accounts.therapist, studio);
    if (!card) {
      await ui.createPatient();
      card = await readCard();
    }
    if (!card) throw new Error("Scheda di test non trovata dopo la creazione.");
    const cardId = card.id;
    const readPlans = async () => (await db.rpc("read_plans", { studio, card: cardId }).throwOnError()).data;
    const plans = await readPlans();
    // Se qualcuno ha pubblicato o modificato lo scopo del piano, fermarsi.
    expect(plans.length, "La scheda dedicata non deve contenere altri piani").toBeLessThanOrEqual(1);
    if (plans.length) {
      const current = plans[0];
      expect(current.state).toBe("open");
      expect(current.versions).toHaveLength(1);
      expect(current.versions[0].published).toBeNull();
      expect(current.versions[0].objective).toBe(planCase.objective);
      expect(current.versions[0].restrictions).toBe(planCase.restrictions);
      expect(current.versions[0].items.map((item: { name: string }) => item.name)).toEqual(planCase.exercises.map(item => item.name));
    }
    await ui.openPatient(studio, cardId);
    const { data: library } = await db.from("exercises").select("name,instructions")
      .eq("practice_id", studio).eq("therapist_id", owner).throwOnError();
    for (const exercise of planCase.exercises) {
      const matches = library.filter(item => item.name === exercise.name);
      expect(matches.length, "Nome di esercizio di test duplicato").toBeLessThanOrEqual(1);
      if (matches.length) expect(matches[0].instructions).toBe(exercise.instructions);
    }
    await ui.prepareExercises(planCase.exercises.filter(item => !library.some(existing => existing.name === item.name)).map(item => item.name));
    const starts = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
    const dialog = await ui.fillPlan(plans.length > 0, starts);
    if (process.env.REHAB_PLAN_INSPECT === "1") {
      console.log("Piano compilato. Per salvarlo e terminare il test scegli Resume nel Playwright Inspector.");
      await page.pause();
    }
    await dialog.getByRole("button", { name: "Salva bozza", exact: true }).click();
    await expect(dialog).toBeHidden();
    await page.reload();
    await expect(page.getByRole("heading", { name: planCase.objective, exact: true })).toBeVisible();
    await expect(page.getByText("Bozza · v1", { exact: true })).toBeVisible();
    const savedPlans = await readPlans();
    expect(savedPlans).toHaveLength(1);
    const saved = savedPlans[0].versions[0];
    expect(saved.published).toBeNull();
    expect(saved).toMatchObject({ objective: planCase.objective, phase: planCase.phase, restrictions: planCase.restrictions, starts, weeks: planCase.weeks });
    expect(saved.items).toHaveLength(planCase.exercises.length);
    for (const [index, exercise] of planCase.exercises.entries()) {
      const { days, ...fields } = exercise;
      expect(saved.items[index]).toMatchObject(fields);
      expect([...saved.items[index].days].sort((a: number, b: number) => a - b)).toEqual(days);
    }
    const summary = {
      patient: planCase.patient.name, patientEmail: planCase.patient.email, card: cardId,
      therapist: auth.user.email, therapistId: owner, studio, url: page.url(),
      result: "Bozza salvata in locale; nessuna pubblicazione", schema: "piano-manuale-v1",
    };
    console.log(JSON.stringify(summary, null, 2));
    await info.attach("caso-utilizzato", { body: JSON.stringify(summary, null, 2), contentType: "application/json" });
  } finally {
    await db.auth.signOut();
  }
});
