import {chromium,expect as base} from "@playwright/test";
import process from "node:process";
import {performance} from "node:perf_hooks";
import {setTimeout as wait} from "node:timers/promises";

const expect=base.configure({timeout:30000});
const slug=process.argv.includes("--bosco")?"bosco":"aurora";
const selected=process.argv.slice(2).filter(a=>/^[1-7]$/.test(a)).map(Number);
const browser=await chromium.launch({headless:!process.argv.includes("--headed")});
const log=value=>process.stdout.write(JSON.stringify(value)+"\n");
// Optional presenter mode. Keep the unpaced regression test as the default.
const guide=process.argv.includes("--guide");
const cues={
  admin:[70,"Distinguere schede, programmi e chiusure. Un feedback mancante non equivale a una seduta saltata."],
  registrazione:[45,"Simulare una nuova anagrafica. Mostrare che assegnazione e invito via email avvengono dopo la registrazione."],
  attesa:[30,"Mostrare cosa vede un paziente prima della pubblicazione."],
  attivita:[35,"Separare incarichi reali e segnalazioni di esempio."],
  piano:[55,"Leggere obiettivo, autore e versione del piano di Alex. Individuare le due versioni nello storico."],
  ricerca:[25,"Ritrovare Alex con la stessa ricerca e lo stesso filtro."],
  oggi:[40,"Mostrare solo la seduta odierna e il collegamento alle istruzioni."],
  calendario:[20,"Confrontare le date future con la seduta di oggi."],
  progressi:[35,"Leggere i valori inviati. Distinguere le risposte mancanti e le anteprime."],
  percorso:[25,"Riconoscere la versione pubblicata e le pubblicazioni precedenti."],
  profilo:[15,"Verificare nome e clinica del paziente."],
  contatti:[15,"Indicare i recapiti della clinica senza aprire servizi esterni."],
  trasferimento:[45,"Mostrare la conferma di trasferimento. La scrittura e la revoca sono provate in SQL con rollback."],
  revisione:[40,"Usare l’avviso di Giulia per mostrare la revisione. Il primo piano resta nello storico."],
  rientro:[35,"Distinguere il programma chiuso di Giulia dal nuovo percorso con il secondo professionista."],
  dimissione:[20,"Mostrare la scheda dimessa e l’assenza di sedute attive."],
  riattivazione:[35,"Usare la stessa scheda, senza duplicare account o riaprire il vecchio piano."],
  anteprime:[45,"Separare i cinque esempi commerciali dalle statistiche operative calcolate."],
};
const button=(p,name)=>p.getByRole("button",{name,exact:true});
const link=(p,name)=>p.getByRole("link",{name,exact:true});
const errors=[];
async function open(role,width=1366){
  const p=await browser.newPage({viewport:{width,height:844},locale:"it-IT",timezoneId:"Europe/Rome"});
  p.on("pageerror",e=>errors.push(e.message));
  p.on("response",r=>{if(r.status()>=500) errors.push(r.status()+" "+r.request().method());});
  await p.goto("http://127.0.0.1:3119/area/clinica/"+slug);
  const name=role==="paziente1"?"Alex Riva":role==="paziente2"?"Giulia Serra":role[0].toUpperCase()+role.slice(1)+" Demo";
  const profile=p.locator("aside button[aria-pressed]").filter({hasText:name});
  await profile.click();
  await expect(profile).toHaveAttribute("aria-pressed","true");
  await expect(button(p,"Accedi")).toBeFocused();
  await expect(p.locator("[name=email]")).toHaveValue(role+"@example.test");
  await button(p,"Accedi").click();
  await expect(p.getByRole("navigation")).toBeVisible();
  return p;
}
async function inspect(p,label){
  const audit=await p.evaluate(()=>{
    const doc=globalThis.document;
    const visible=el=>el.getBoundingClientRect().height>0;
    const controls=[...doc.querySelectorAll("button,a,input,select,summary")].filter(visible);
    const small=controls.filter(el=>el.getBoundingClientRect().height<44 || el.getBoundingClientRect().width<44);
    const luminance=color=>{
      const rgb=color.match(/[\d.]+/g).slice(0,3).map(n=>Number(n)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
      return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
    };
    const contrasts=[...doc.querySelectorAll(".pill,nav a,summary span,article span")].filter(visible).flatMap(el=>{
      const style=globalThis.getComputedStyle(el);
      if(!el.innerText.trim() || style.backgroundColor==="rgba(0, 0, 0, 0)") return [];
      const a=luminance(style.color),b=luminance(style.backgroundColor);
      return [(Math.max(a,b)+.05)/(Math.min(a,b)+.05)];
    });
    return {width:globalThis.innerWidth,overflow:doc.documentElement.scrollWidth-globalThis.innerWidth,
      small:[...new Set(small.map(el=>el.tagName+" "+el.innerText.slice(0,25)+" "+Math.round(el.getBoundingClientRect().height)))].slice(0,6),
      contrast:contrasts.length?Math.min(...contrasts).toFixed(2):null};
  });
  log({label,...audit});
  expect(audit.overflow).toBe(0);
  expect(audit.small).toEqual([]);
  if(audit.contrast) expect(Number(audit.contrast)).toBeGreaterThanOrEqual(4.5);
  if(process.argv.includes("--shots")) await p.screenshot({path:".s8-demo/s9-12-"+slug+"-"+label+".png"});
  if(guide){
    const [seconds,notes]=cues[label];
    log({seconds,notes});
    await wait(seconds*1000);
    await expect(p.locator("main")).toBeVisible();
  }
}
async function tab(p,name){
  await link(p,name).focus();
  await p.keyboard.press("Enter");
  await expect(p.locator("h1")).toHaveText(name);
}
async function cancel(p,trigger){
  const dialog=p.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await p.keyboard.press("Escape");
  if(await button(p,"Scarta modifiche").isVisible()) await button(p,"Scarta modifiche").click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
}
async function officeDialog(action,email,label){
  const p=await open("segreteria",820);
  await p.getByRole("searchbox").fill(email);
  const trigger=button(p,action);
  await trigger.click();
  const dialog=p.getByRole("dialog");
  await dialog.locator("select").selectOption({label:"fisio2@example.test"});
  await expect(dialog).toContainText(action==="Riassegna"?"perderà":"stessa scheda");
  await inspect(p,label);
  await cancel(p,trigger);
}
const steps=[
  async()=>{
    const p=await open("admin");
    const counts=p.locator('dl[aria-label="Indicatori della clinica"] dd:first-of-type');
    await expect(counts).toHaveText(slug==="aurora"?["15","3","8","3"]:["15","2","7","4"]);
    const chart=p.getByRole("article",{name:"Andamento dei programmi"});
    await chart.getByRole("combobox").selectOption("months");
    await inspect(p,"admin");
    await chart.locator("summary").click();
    await expect(chart.locator("tbody tr")).toHaveCount(6);
    log({trend:await chart.locator("tbody").innerText()});
  },
  async()=>{
    const p=await open("segreteria",820);
    await expect(p.getByText(/Pazienti con percorso attivo/)).toBeVisible();
    await expect(p.getByRole("link",{name:/Apri scheda/})).toHaveCount(0);
    const trigger=button(p,"Nuovo paziente");
    await trigger.click();
    const dialog=p.getByRole("dialog");
    await dialog.locator("[name=name]").fill("Prova S9");
    await dialog.locator("[name=email]").fill("tour-s9@example.test");
    await inspect(p,"registrazione");
    await cancel(p,trigger);
    await p.getByRole("searchbox").fill("nessuna-corrispondenza");
    await expect(p.getByText(/Nessun risultato/)).toBeVisible();
    const waiting=await open("paziente15",320);
    await expect(waiting.getByText("Nessun piano pubblicato")).toBeVisible();
    await inspect(waiting,"attesa");
  },
  async()=>{
    const p=await open("fisio1");
    await inspect(p,"attivita");
    await tab(p,"Pazienti");
    await p.getByRole("searchbox").fill("Alex Riva");
    await p.getByRole("combobox",{name:"Stato scheda"}).selectOption("open");
    await p.getByRole("link",{name:/Apri scheda di Alex Riva/}).click();
    await expect(p.locator("h1")).toHaveText("Alex Riva");
    await inspect(p,"piano");
    await button(p,"Storico").click();
    await expect(p.locator("summary").filter({hasText:"Ginocchio"})).toHaveCount(2);
    await link(p,"← Pazienti").click();
    await expect(p.getByRole("searchbox")).toHaveValue("Alex Riva");
    await expect(p.getByRole("combobox",{name:"Stato scheda"})).toHaveValue("open");
    await inspect(p,"ricerca");
  },
  async()=>{
    const p=await open("paziente1",390);
    await expect(p.getByText("Seduta di oggi",{exact:true})).toBeVisible();
    await inspect(p,"oggi");
    const instructions=p.getByRole("link",{name:/Istruzioni per/}).first();
    if(await instructions.count()){
      await instructions.click();
      await expect(p.locator('[id^="exercise-"]:target')).toBeVisible();
    }
    for(const [name,label] of [["Prossime sedute","calendario"],["Progressi","progressi"],["Percorso","percorso"],["Profilo","profilo"],["Contatti","contatti"]]){
      await tab(p,name);
      if(name==="Progressi") {
        await expect(p.getByRole("heading",{name:/Feedback inviati · [1-9]/})).toBeVisible();
        const older=p.locator("summary").filter({hasText:"Feedback precedenti"});
        await expect(p.locator("article li:visible")).toHaveCount(3);
        await older.focus();
        await p.keyboard.press("Enter");
        expect(await p.locator("article li:visible").count()).toBeGreaterThan(3);
        await older.click();
        const example=p.locator("summary").filter({hasText:"Indicatori di esempio"});
        await example.click();
        await expect(example).toContainText("Anteprima · dati fittizi");
        await p.evaluate(()=>globalThis.scrollTo(0,0));
      }
      if(name==="Percorso") await expect(p.getByRole("heading",{name:"Storico delle pubblicazioni"})).toBeVisible();
      if(name==="Profilo") await expect(p.getByText("Alex Riva",{exact:true})).toBeVisible();
      await inspect(p,label);
    }
  },
  async()=>{
    await officeDialog("Riassegna","paziente1@example.test","trasferimento");
    const p=await open("fisio2");
    await expect(p.getByRole("link",{name:"Consulta assegnazione di Giulia Serra"})).toBeVisible();
    await inspect(p,"revisione");
    await tab(p,"Pazienti");
    await p.getByRole("searchbox").fill("Alex Riva");
    await expect(p.getByText(/Nessuna scheda corrisponde/)).toBeVisible();
  },
  async()=>{
    const p=await open("paziente2",390);
    await tab(p,"Percorso");
    await expect(p.getByText("Piano concluso",{exact:true})).toBeVisible();
    await p.getByRole("heading",{name:"Storico delle pubblicazioni"}).scrollIntoViewIfNeeded();
    await inspect(p,"rientro");
    const discharged=await open("paziente10",390);
    await expect(discharged.getByText("Percorso concluso",{exact:true})).toBeVisible();
    await inspect(discharged,"dimissione");
    await officeDialog("Riattiva paziente","paziente10@example.test","riattivazione");
  },
  async()=>{
    const p=await open("admin");
    await expect(p.getByText("Calcolato · dati fittizi",{exact:true})).toBeVisible();
    const previews=p.getByText("Anteprima · dati fittizi",{exact:true});
    await expect(previews).toHaveCount(5);
    const region=p.getByRole("region",{name:"Anteprime sulla continuità dei percorsi"});
    await region.evaluate(el=>el.scrollIntoView({block:"start",behavior:"instant"}));
    for (const badge of await previews.all()) await expect(badge).toBeInViewport();
    await inspect(p,"anteprime");
  },
];
try {
  for(const n of selected.length?selected:[1,2,3,4,5,6,7]){
    const started=performance.now();
    log({step:n,start:new Date().toISOString()});
    await steps[n-1]();
    for(const context of browser.contexts()) await context.close();
    expect(errors).toEqual([]);
    log({step:n,seconds:Math.round((performance.now()-started)/100)/10,end:new Date().toISOString()});
  }
} finally { await browser.close(); }
