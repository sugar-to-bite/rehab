import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const configured = existsSync(".local-accounts.json");
test.skip(!configured, "Richiede gli account Supabase locali");

function localConfig() {
  const output = execFileSync(process.execPath, ["node_modules/supabase/dist/supabase.js","status","-o","env"], {encoding:"utf8"});
  const env = Object.fromEntries([...output.matchAll(/^(\w+)="([^"]*)"\r?$/gm)].map(([,k,v])=>[k,v]));
  expect(env.API_URL).toBe("http://127.0.0.1:56321");
  return env;
}
function localAdmin() {
  const env = localConfig();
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
      const confirmation = await page.context().browser()!.newPage();
      await confirmation.goto("/area/recupero?conferma=1");
      await confirmation.getByLabel("Email").fill(patient.email);
      await confirmation.getByLabel("Codice a 8 cifre").fill(message.HTML.match(/\b\d{8}\b/)[0]);
      await confirmation.getByRole("button",{name:"Conferma email"}).click();
      await expect(confirmation.getByText(/Email confermata/)).toBeVisible();
      await confirmation.close();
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
    await patient.getByRole("button",{name:"Inizia seduta"}).click();
    const form = patient.getByRole("dialog",{name:"Feedback seduta"});
    await expect(form).toBeVisible();
    await expect(form.getByRole("heading",{name:/^Seduta ·/})).toBeFocused();
    await patient.keyboard.press("Tab");
    await expect(form.getByRole("button",{name:"Chiudi"})).toBeFocused();
    expect(await form.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await form.getByLabel("Esito").selectOption("Parziale");
    await form.getByLabel(/Dolore durante/).selectOption("0");
    await form.getByLabel(/^Difficoltà ·/).selectOption("2");
    await form.getByLabel(/Serie ·/).fill("2");
    await form.getByLabel(/Ripetizioni ·/).fill("5");
    await form.getByLabel(/Dolore dopo/).selectOption("4");
    await form.getByRole("button",{name:"Riepilogo"}).click();
    await expect(form.getByLabel("Motivo")).toBeFocused();
    await patient.reload();
    await patient.getByRole("button",{name:"Riprendi seduta"}).click();
    await expect(form.getByLabel(/Dolore durante/)).toHaveValue("0");
    await form.getByLabel("Motivo").selectOption("Dolore");
    await approval.check();
    await submit("Approva e pubblica");
    await form.getByRole("button",{name:"Riepilogo"}).click();
    await expect(form.getByRole("heading",{name:/Riepilogo/})).toBeFocused();
    await expect(form.getByText(/Dolore durante 0/)).toBeVisible();
    const sendFeedback = form.getByRole("button",{name:"Invia feedback"});
    await patient.context().setOffline(true);
    await sendFeedback.click();
    await expect(form.getByRole("alert")).toBeVisible();
    await patient.context().setOffline(false);
    // Drop only the response after the action has finished, leaving polling intact.
    let dropped = false;
    await patient.route("**/area/"+id,async route=>{
      if(dropped || !route.request().postData()?.includes('"performed"')) return route.continue();
      const response=await route.fetch();
      expect(response.ok()).toBe(true);
      dropped=true;
      await route.abort("failed");
    });
    await sendFeedback.click();
    await expect.poll(()=>dropped).toBe(true);
    await expect(form.getByText(/Invio non confermato/)).toBeVisible();
    await expect(patient.getByText("Feedback registrato")).toHaveCount(0);
    const env=localConfig();
    async function authenticated(i:number){
      const db=createClient(env.API_URL,env.PUBLISHABLE_KEY||env.ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
      const {error}=await db.auth.signInWithPassword(accounts[i]);
      if(error)throw error;
      return db;
    }
    const [client,colleague]=await Promise.all([authenticated(2),authenticated(1)]);
    const read=async()=> (await client.rpc("sessions",{studio:id,card:null}).throwOnError()).data;
    const [original]=await read();
    expect(original.history).toHaveLength(1);
    await sendFeedback.click();
    await expect(patient.getByText("Feedback registrato")).toBeVisible();
    expect((await read())[0].history).toHaveLength(1);
    const correct=patient.getByRole("button",{name:"Correggi feedback"});
    await correct.press("Enter");
    await expect(form.getByLabel(/Dolore dopo/)).toHaveValue("4");
    await patient.keyboard.press("Escape");
    await expect(form).toBeHidden();
    await expect(correct).toBeFocused();
    await page.reload();
    await click("Feedback");
    const period=page.getByRole("combobox",{name:"Periodo"});
    await expect(period).toHaveValue("30");
    for(const range of ["7","all","custom"]){
      await period.selectOption(range);
      await expect(page.getByRole("heading",{name:"67%"})).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
    }
    await page.getByLabel("Al",{exact:true}).fill(offset(-1));
    await expect(page.getByRole("alert").filter({hasText:"Verifica le date del periodo"})).toBeVisible();
    await period.selectOption("30");
    await expect(page.getByRole("heading",{name:"100%"})).toBeVisible();
    await expect(page.getByRole("heading",{name:"0%",exact:true})).toBeVisible();
    await expect(page.getByText(/Parziale · Prima fase v1/)).toBeVisible();
    await page.getByText(/Parziale · Prima fase v1/).click();
    await expect(page.getByText(/Dolore dopo la seduta 4/)).toBeVisible();
    // A second therapist assigns an independent plan on the same day.
    await admin.from("care_assignments").insert({practice_id:id,therapist_id:users[1],patient_id:users[2]}).throwOnError();
    const card=(await colleague.from("patient_cards").select("id").eq("patient_id",users[2]).single().throwOnError()).data.id;
    const exercise=(await colleague.from("exercises").insert({practice_id:id,name:"Movimento B",instructions:"Istruzioni B"}).select("id").single().throwOnError()).data.id;
    const prescription={objective:"Piano parallelo",phase:"B",starts:today,weeks:1,restrictions:"",
      items:[{id:exercise,name:"Movimento B",instructions:"Istruzioni B",sets:2,seconds:30,rest:10,days:[0]}]};
    const revision=(await colleague.rpc("write_plan",{studio:id,card,expected:null,operation:"publish",body:prescription,approved:true}).throwOnError()).data;
    await patient.reload();
    await expect(patient.getByRole("article")).toHaveCount(2);
    await expect(patient.getByRole("button",{name:"Inizia seduta"})).toHaveCount(1);
    const both=await read();
    expect(both).toHaveLength(2);
    const parallel=both.find((r:{plan:string})=>r.plan!==original.plan);
    const params={studio:id,card:null,target:parallel.plan,scheduled:today,version_key:parallel.vid};
    const send=(expected:number,notes:string)=>client.rpc("sessions",{...params,expected,answers:{
      items:[{status:"Completo",pain:"1",effort:"2"}],performed:today,after:"0",stopped:false,notes
    }});
    await Promise.all([0,1].map(()=>client.rpc("sessions",params).throwOnError()));
    const copies=await Promise.all(Array.from({length:6},()=>send(0,"Identico")));
    expect(copies.map(r=>r.error)).toEqual(Array(6).fill(null));
    const corrections=await Promise.all([send(1,"A"),send(1,"B")]);
    expect(corrections.filter(r=>!r.error)).toHaveLength(1);
    expect(corrections.find(r=>r.error)?.error?.message).toContain("stale");
    const visible=(await colleague.rpc("sessions",{studio:id,card}).throwOnError()).data;
    expect(visible).toHaveLength(1);
    expect(visible[0].history).toHaveLength(2);
    expect(visible[0].history[0].data.notes).toBe("Identico");
    expect((await read()).find((r:{plan:string})=>r.plan===original.plan)).toEqual(original);
    await colleague.rpc("write_plan",{studio:id,card,expected:revision,operation:"close",body:null,approved:false}).throwOnError();
    await click("Piano");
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

test("modelli personali tra due schede, revisioni e archivio", async ({page})=>{
  test.setTimeout(120000);
  page.setDefaultTimeout(7500);
  const env=localConfig();
  const admin=createClient(env.API_URL,env.SECRET_KEY||env.SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const studio=randomUUID();
  const accounts=[0,1,2].map(n=>({email:"template"+n+"-"+studio+"@example.test",password:randomUUID()}));
  const users:string[]=[];
  const dialog=page.getByRole("dialog");
  const button=(name:string)=>page.getByRole("button",{name,exact:true});
  async function submit(name:string){
    await dialog.getByRole("button",{name,exact:true}).click();
    await expect(dialog).toBeHidden();
  }
  async function connect(i:number){
    const db=createClient(env.API_URL,env.PUBLISHABLE_KEY||env.ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
    const {error}=await db.auth.signInWithPassword(accounts[i]);
    if(error)throw error;
    return db;
  }
  try{
    await admin.from("practices").insert({id:studio,name:"Laboratorio modelli"}).throwOnError();
    for(const account of accounts){
      const {data,error}=await admin.auth.admin.createUser({...account,email_confirm:true});
      if(error)throw error;
      users.push(data.user.id);
    }
    await admin.from("practice_memberships").insert(users.map((user_id,i)=>({practice_id:studio,user_id,role:i?"patient":"therapist"}))).throwOnError();
    await admin.from("care_assignments").insert(users.slice(1).map(patient_id=>({practice_id:studio,therapist_id:users[0],patient_id}))).throwOnError();
    const [db,patient]=await Promise.all([connect(0),connect(2)]);
    const models=async()=> (await db.rpc("personal_templates",{studio,operation:"list",body:{}}).throwOnError()).data.models;
    const cards=(await db.from("patient_cards").select("id,email").eq("practice_id",studio).order("email").throwOnError()).data;
    const exercise=(await db.from("exercises").insert({practice_id:studio,name:"Prova",instructions:"Dal catalogo"}).select("id").single().throwOnError()).data.id;
    const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});
    const body={objective:"Privato A",phase:"Privato B",restrictions:"Privato C",weeks:2,starts:today,items:[
      {id:exercise,name:"Prova",instructions:"Privato D",notes:"Privato E",load:"Privato F",sets:2,reps:5,rest:10,days:[0,7]}
    ]};
    await db.rpc("write_plan",{studio,card:cards[0].id,expected:null,operation:"publish",body,approved:true}).throwOnError();
    const root="/area/"+studio;
    await page.goto("/area/accesso");
    await login(page,accounts[0]);
    await button("Accedi").click();
    await page.getByText(/Laboratorio modelli/).click();
    await page.getByRole("link",{name:"Modelli personali"}).click();
    await button("Crea modello").click();
    await page.keyboard.press("Escape");
    await expect(button("Crea modello")).toBeFocused();
    await button("Crea modello").click();
    await dialog.getByLabel("Nome del modello").fill("Da zero");
    await dialog.getByLabel("Aggiungi esercizio").selectOption({label:"Prova"});
    await dialog.getByLabel("Ripetizioni").fill("10");
    await dialog.getByRole("button",{name:"Giorno 1",exact:true}).click();
    await submit("Salva modello");
    await expect(page.getByText("Da zero · v1")).toBeVisible();
    await page.goto(root+"/pazienti/"+cards[0].id);
    await button("Salva come modello").click();
    await expect(dialog).not.toContainText("Privato");
    await expect(dialog).toContainText("Dal catalogo");
    await dialog.getByLabel("Nome del modello").fill("Base");
    await submit("Salva modello");
    const catalog=await models();
    expect(catalog).toHaveLength(2);
    expect(JSON.stringify(catalog)).not.toContain("Privato");
    const base=catalog.find((m:{versions:{name:string}[]})=>m.versions[0].name==="Base");
    await db.from("exercises").update({instructions:"Nuove istruzioni"}).eq("id",exercise).throwOnError();
    await page.goto(root+"/pazienti/"+cards[1].id);
    await button("Crea piano da modello").click();
    await dialog.getByLabel("Modello personale").selectOption(base.id);
    await dialog.getByLabel("Obiettivo per il paziente").fill("Piano personalizzato");
    await dialog.getByLabel("Data di inizio").fill("2026-12-31");
    await expect(dialog).toContainText(/2026.*2027/);
    await expect(dialog).toContainText("Modello · Dal catalogo");
    await expect(dialog).toContainText("Libreria · Nuove istruzioni");
    await button("Crea bozza").click();
    await expect(dialog.getByRole("checkbox")).toBeFocused();
    await dialog.getByLabel("Data di inizio").fill(today);
    await dialog.getByRole("checkbox").check();
    expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await submit("Crea bozza");
    await expect(page.getByText("Da modello · Base v1")).toBeVisible();
    await expect(page.locator("body")).not.toContainText("Privato");
    await expect(button("Crea piano da modello")).toHaveCount(0);
    const read=async()=> (await patient.rpc("read_plans",{studio,card:null}).throwOnError()).data;
    expect(await read()).toEqual([]);
    await button("Modifica").click();
    await dialog.getByLabel("Fase",{exact:true}).fill("Nuova");
    await dialog.getByRole("checkbox").check();
    await submit("Approva e pubblica");
    const published=(await read())[0];
    expect(published.current.items[0].instructions).toBe("Nuove istruzioni");
    expect(JSON.stringify(published)).not.toContain("Base");
    const params={studio,card:null,target:published.id,scheduled:today,version_key:published.current.id};
    await patient.rpc("sessions",params).throwOnError();
    const feedback=(await patient.rpc("sessions",{...params,expected:0,answers:{items:[{status:"Completo",pain:"0",effort:"1"}],performed:today,after:"0",stopped:false}}).throwOnError()).data;
    await button("Modelli").click();
    await page.getByLabel("Cerca per nome").fill("Base");
    await expect(page.getByText("Da zero · v1")).toHaveCount(0);
    await button("Modifica modello").click();
    await dialog.getByLabel("Ripetizioni").fill("7");
    await dialog.getByRole("checkbox").check();
    await submit("Salva modello");
    await expect(page.getByText("Base · v2")).toBeVisible();
    await expect(page.getByText(/Versione precedente · Base v1/)).toBeVisible();
    await button("Archivia").click();
    await submit("Conferma");
    await button("Archiviati").click();
    await button("Ripristina").click();
    await submit("Conferma");
    await button("Piano").click();
    await expect(page.getByText("Da modello · Base v1")).toBeVisible();
    expect((await read())[0]).toEqual(published);
    expect((await patient.rpc("sessions",{studio,card:null}).throwOnError()).data).toEqual(feedback);
    const active=(await models()).find((m:{id:string})=>m.id===base.id);
    const edits=await Promise.all(["Uno","Due"].map(name=>db.rpc("personal_templates",{studio,operation:"edit",body:{
      id:active.id,revision:active.revision,weeks:2,items:active.versions[0].items,name
    }})));
    expect(edits.filter(r=>!r.error)).toHaveLength(1);
    expect(edits.find(r=>r.error)?.error?.message).toContain("stale");
    expect((await patient.rpc("personal_templates",{studio,operation:"list",body:{}})).error?.code).toBe("42501");
  }finally{
    await admin.from("practice_memberships").delete().eq("practice_id",studio).throwOnError();
    await admin.from("practices").delete().eq("id",studio).throwOnError();
    for(const uid of users)await admin.auth.admin.deleteUser(uid);
  }
});

test("amministrazione separata, posta, revoche e ultimo amministratore", async ({page, browser,request})=>{
 test.setTimeout(110000);
 page.setDefaultTimeout(9000);
 const env=localConfig();
 const admin=createClient(env.API_URL,env.SECRET_KEY||env.SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const studio=randomUUID();
 const ids:string[]=[];
 const accounts=[0,1,2].map(n=>({email:"studio"+n+"-"+studio+"@example.test",password:randomUUID()}));
 const staff=await browser.newPage({viewport:page.viewportSize()});
 const dialog=page.getByRole("dialog");
 const submit=async(name:string)=>{
 await dialog.getByRole("button",{name,exact:true}).click();
 await expect(dialog).toBeHidden();
 };
 const connect=async(i:number)=>{
 const db=createClient(env.API_URL,env.PUBLISHABLE_KEY||env.ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const {error}=await db.auth.signInWithPassword(accounts[i]);
 if(error)throw error;
 return db;
 };
 try{
 await admin.from("practices").insert({id:studio,name:"Prova accessi"}).throwOnError();
 for(const account of accounts){
 const {data,error}=await admin.auth.admin.createUser({...account,email_confirm:true});
 if(error)throw error;
 ids.push(data.user.id);
 }
 await admin.from("practice_memberships").insert([{practice_id:studio,user_id:ids[0],role:"admin",is_admin:true},{practice_id:studio,user_id:ids[2],role:"patient",is_admin:false}]).throwOnError();
 await page.goto("/area/accesso");
 await login(page,accounts[0]);
 await page.getByRole("button",{name:"Accedi"}).click();
 await page.getByText(/Prova accessi/).click();
 await expect(page.getByText("I miei pazienti")).toHaveCount(0);
 await page.getByRole("link",{name:"Amministrazione"}).click();
 const me=page.locator("div").filter({has:page.getByRole("heading",{name:/ · Tu$/})}).filter({has:page.getByRole("button",{name:"Sospendi accesso"})}).last();
 await me.getByRole("button",{name:"Sospendi accesso"}).click();
 await dialog.getByRole("button",{name:"Sospendi accesso"}).click();
 await expect(dialog.getByRole("alert")).toContainText("almeno un amministratore");
 await page.keyboard.press("Escape");
 await page.getByRole("button",{name:"Invita fisioterapista"}).click();
 await dialog.getByLabel("Email professionale").fill(accounts[1].email);
 await submit("Invia invito");
 await expect(page.getByText(/Invito inviato a/)).toBeVisible();
 const message=await localMail(request,accounts[1].email);
 const href=message.Text.match(/http:\/\/localhost:3000\/area\/professionista#[a-f0-9]{64}/)?.[0];
 if(!href)throw new Error("Invito locale assente");
 await staff.goto(href);
 await login(staff,accounts[1]);
 await staff.getByRole("button",{name:"Accedi e accetta"}).click();
 await expect(staff.getByText("I miei pazienti")).toBeVisible();
 const [manager,professional]=await Promise.all([connect(0),connect(1)]);
 const team=(operation:string,body:object={})=>manager.rpc("access_console",{studio,operation,body});
 expect((await professional.rpc("access_console",{studio,operation:"overview",body:{}})).error?.code).toBe("42501");
 await admin.from("care_assignments").insert({practice_id:studio,therapist_id:ids[1],patient_id:ids[2]}).throwOnError();
 const card=(await professional.from("patient_cards").select("id").eq("practice_id",studio).single().throwOnError()).data.id;
 expect((await manager.from("patient_cards").select("id").eq("practice_id",studio).throwOnError()).data).toEqual([]);
 await page.reload();
 const colleague=page.locator("div").filter({has:page.getByRole("heading",{name:accounts[1].email})}).filter({has:page.getByRole("button",{name:"Nomina amministratore"})}).last();
 await colleague.getByRole("button",{name:"Sospendi accesso"}).click();
 await submit("Sospendi accesso");
 await staff.reload();
 await expect(staff.getByText("I miei pazienti")).toHaveCount(0);
 expect((await professional.from("patient_cards").select("id").throwOnError()).data).toEqual([]);
 await page.getByRole("button",{name:"Riattiva accesso"}).click();
 await submit("Riattiva accesso");
 await staff.goto(page.url().split("/amministrazione")[0]);
 await staff.getByRole("button",{name:"Termina assegnazione"}).click();
 await staff.getByRole("dialog").getByRole("button",{name:"Termina assegnazione"}).click();
 await expect(staff.getByText(/Assegnazione terminata/)).toBeVisible();
 expect((await professional.from("patient_cards").select("id").eq("id",card).throwOnError()).data).toEqual([]);
 await colleague.getByRole("button",{name:"Nomina amministratore"}).click();
 await submit("Nomina amministratore");
 await page.getByRole("combobox",{name:"Operazione"}).selectOption("terminate");
 await expect(page.getByText(/Termina assegnazione · Completata/)).toBeVisible();
 await page.getByLabel("Data (Roma)").fill("2001-01-01");
 await expect(page.getByText(/Nessuna operazione/)).toBeVisible();
 const concurrent=await Promise.all([team("suspend",{member:ids[1]}),professional.rpc("access_console",{studio,operation:"suspend",body:{member:ids[0]}})]);
 expect(concurrent.filter(x=>!x.error&&!x.data?.error)).toHaveLength(1);
 const remaining=await admin.from("practice_memberships").select("user_id").eq("practice_id",studio).eq("is_admin",true).eq("suspended",false).throwOnError();
 expect(remaining.data).toHaveLength(1);

 }finally{
 await staff.close();
 await admin.from("practice_memberships").delete().eq("practice_id",studio).throwOnError();
 await admin.from("practices").delete().eq("id",studio).throwOnError();
 for(const id of ids)await admin.auth.admin.deleteUser(id)
 }
});

async function localMail(request:import("@playwright/test").APIRequestContext,email:string){
 const inbox="http://127.0.0.1:56324/api/v1";
 const search=async()=> (await (await request.get(inbox+"/search",{params:{query:"to:"+email}})).json()).messages[0]?.ID;
 await expect.poll(search).toBeTruthy();
 return (await request.get(inbox+"/message/"+await search())).json();
}

test("recupero password monouso e sessione precedente",async({page,request})=>{
 test.setTimeout(60000);
 const env=localConfig();
 const admin=createClient(env.API_URL,env.SECRET_KEY||env.SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const db=createClient(env.API_URL,env.PUBLISHABLE_KEY||env.ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const account={email:"recupero-"+randomUUID()+"@example.test",password:randomUUID()};
 const studio=randomUUID();
 const {data,error}=await admin.auth.admin.createUser({...account,email_confirm:true});
 if(error)throw error;
 const user=data.user.id;
 try{
 await admin.from("practices").insert({id:studio,name:"Recupero"}).throwOnError();
 await admin.from("practice_memberships").insert({practice_id:studio,user_id:user,role:"patient"}).throwOnError();
 expect((await db.auth.signInWithPassword(account)).error).toBeNull();
 expect((await db.from("practices").select("id").throwOnError()).data).toHaveLength(1);
 for(const email of ["missing-"+account.email,account.email]){
 await page.goto("/area/accesso");
 await page.getByText("Password dimenticata?").click();
 await expect(page.getByRole("heading",{name:"Recupera password"})).toBeVisible();
 await page.getByLabel("Email").fill(email);
 await expect(page.getByLabel("Email")).toHaveValue(email);
 await page.getByRole("button",{name:"Invia codice"}).click();
 await expect(page.getByText(/Se l’indirizzo è registrato/)).toBeVisible();
 }
 const mail=await localMail(request,account.email);
 const token=mail.HTML.match(/\b\d{8}\b/)?.[0];
 if(!token) throw new Error("Codice di recupero locale assente");
 const original = page;
 page = await original.context().browser()!.newPage({viewport: original.viewportSize()});
 async function enterCode(){
 await page.goto("/area/recupero");
 await page.getByText("Ho già un codice").click();
 await expect(page.getByLabel("Codice a 8 cifre")).toBeVisible();
 await page.getByLabel("Email").fill(account.email);
 await expect(page.getByLabel("Email")).toHaveValue(account.email);
 await page.getByLabel("Codice a 8 cifre").fill(token!);
 }
 await enterCode();
 const password=randomUUID();
 await page.getByLabel("Nuova password").fill(password);
 await page.getByLabel("Conferma password").fill(password);
 await page.getByRole("button",{name:"Aggiorna password"}).click();
 await expect(page.getByText(/Password aggiornata/)).toBeVisible();
 expect((await db.from("practices").select("id").throwOnError()).data).toEqual([]);
 await enterCode();
 await page.getByLabel("Nuova password").fill(account.password);
 await page.getByLabel("Conferma password").fill(account.password);
 await page.getByRole("button",{name:"Aggiorna password"}).click();
 await expect(page.getByText(/Codice non valido/)).toBeVisible();
 await page.goto("/area/accesso");
 await login(page,{...account,password});
 await page.getByRole("button",{name:"Accedi"}).click();
 await expect(page.getByText(/Recupero · Paziente/)).toBeVisible();
 await page.close();
 }finally{
 await admin.from("practice_memberships").delete().eq("practice_id",studio).throwOnError();
 await admin.from("practices").delete().eq("id",studio).throwOnError();
 await admin.auth.admin.deleteUser(user);
 }
});
