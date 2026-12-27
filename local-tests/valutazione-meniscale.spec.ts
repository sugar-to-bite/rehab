import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { planCase } from "./fixtures/piano-paziente";
import { meniscusCase } from "./fixtures/valutazione-meniscale";
import { PianoPaziente } from "./pages/piano-paziente";
import { fillMeniscusAssessment } from "./pages/valutazione-meniscale";

test("apre e compila tutta la valutazione meniscale senza salvare", async ({ page, headless }, info) => {
  const env = Object.fromEntries(readFileSync(".env.local", "utf8").split(/\r?\n/)
    .map(line => line.match(/^([A-Z_]+)=(.*)$/))
    .filter((match): match is RegExpMatchArray => !!match)
    .map(match => [match[1], match[2].trim().replace(/^(['"])(.*)\1$/, "$2")]));
  expect(env.SUPABASE_URL, "Usare esclusivamente Supabase locale").toBe("http://127.0.0.1:56321");
  const accounts = JSON.parse(readFileSync(".local-accounts.json", "utf8"));
  expect(accounts.therapist.email).toMatch(/@example\.test$/);
  expect(accounts.first).toMatch(/^[a-f0-9-]{36}$/);
  const db = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: auth, error } = await db.auth.signInWithPassword(accounts.therapist);
  if (error || !auth.user) throw new Error("Accesso locale non riuscito; verificare Supabase e gli account fittizi.");
  let cardId: string;
  const owner = auth.user.id;
  try {
    const { data: card } = await db.from("patient_cards").select("id,full_name,archived,patient_id")
      .eq("practice_id", accounts.first).eq("therapist_id", owner)
      .eq("email", planCase.patient.email).maybeSingle().throwOnError();
    if (!card) throw new Error("Manca Andrea Test Playwright. Preparare prima la scheda con test:plan:local.");
    expect(card.full_name).toBe(planCase.patient.name);
    expect(card.archived).toBe(false);
    expect(card.patient_id).toBeNull();
    cardId = card.id;
  } finally {
    await db.auth.signOut();
  }
  const ui = new PianoPaziente(page);
  await ui.login(accounts.therapist, accounts.first);
  await ui.openPatient(accounts.first, cardId);
  const storage = () => page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)
    .filter(([key]) => key.startsWith("rehab:assessment-prototype:"))));
  const before = await storage();
  const writes: string[] = [];
  const recordWrite = (request: import("@playwright/test").Request) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method())) writes.push(request.method());
  };
  page.on("request", recordWrite);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
  const steps = meniscusCase(today);
  await fillMeniscusAssessment(page, steps);
  expect(await storage(), "La compilazione non deve salvare una bozza in sessionStorage").toEqual(before);
  expect(writes, "Nessuna richiesta di scrittura durante la compilazione").toEqual([]);
  page.off("request", recordWrite);
  const summary = {
    patient: planCase.patient.name, therapist: accounts.therapist.email, therapistId: owner,
    card: cardId, url: page.url(), fields: steps.reduce((count, step) => count + Object.keys(step.values).length, 0),
    result: "Valutazione compilata e verificata; nessun salvataggio",
  };
  await info.attach("valutazione-compilata", { body: JSON.stringify(summary, null, 2), contentType: "application/json" });
  console.log(JSON.stringify(summary, null, 2));
  if (!headless) {
    console.log("VALUTAZIONE COMPILATA: pausa prima di Salva bozza. Resume termina il test SENZA salvare.");
    await page.pause();
  }
  // Intenzionalmente nessun Salva bozza, submit o scrittura dopo la pausa.
});
