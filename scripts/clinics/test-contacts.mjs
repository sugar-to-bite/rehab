import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import process from "node:process";

const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const origin="http://127.0.0.1:3119";
const browser=await chromium.launch();
const button=(p,name)=>p.getByRole("button",{name,exact:true});
const field=(p,name)=>p.getByLabel(name,{exact:true});
const external=[];
async function open(slug,login) {
  const page=await browser.newPage({viewport:{width:login==="admin"?1280:320,height:820}});
  await page.route("**/*",route=>{
    const url=route.request().url();
    if (url.startsWith(origin+"/")) return route.continue();
    external.push(url);
    return route.abort();
  });
  await page.goto(origin+"/area/clinica/"+slug);
  await page.locator("[name=email]").fill(login+"@example.test");
  await page.locator("[name=password]").fill(passwords[slug+"-"+login]);
  await button(page,"Accedi").click();
  const link=page.getByRole("link",{name:"Contatti",exact:true});
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toHaveText("Contatti",{timeout:20000});
  await expect(page.locator("[data-clinic]")).toHaveAttribute("data-clinic",slug);
  await expect(button(page,"Modifica")).toHaveCount(login==="admin"?1:0);
  expect(await page.locator("html").evaluate(el=>el.scrollWidth===el.clientWidth)).toBe(true);
  return page;
}
try {
  const manager=await open("aurora","admin");
  const original=manager.url();
  const patient=await open("aurora","paziente1");
  const other=await open("bosco","paziente10");
  for (const [page,slug,address,num] of [
    [patient,"aurora","Via della Luce 12, Milano","2"],
    [other,"bosco","Via degli Abeti 8, Torino","3"],
  ]) {
    const targets=await page.locator("article a[rel]").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
    expect(targets).toEqual(["https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address),
      "tel:+120255501"+num+"1","https://wa.me/120255501"+num+"2","mailto:info@"+slug+".example.test",
      "https://"+slug+".example.test"]);
    if (process.argv.includes("--preview")) await page.screenshot({path:".s8-demo/"+slug+"-contacts.png",fullPage:true});
  }
  expect((await other.goto(original)).status()).toBe(404);
  await button(manager,"Modifica").click();
  const hours=field(manager,"Orari di apertura");
  const before=await hours.inputValue();
  await hours.fill("Annullare");
  await button(manager,"Annulla").click();
  await button(manager,"Modifica").click();
  await expect(hours).toHaveValue(before);
  const phone=field(manager,"Telefono");
  const oldPhone=await phone.inputValue();
  await phone.fill("123");
  await button(manager,"Salva contatti").click();
  await expect(manager.locator("form").getByRole("alert")).toContainText("prefisso internazionale");
  await phone.fill(oldPhone);
  const temp=before+"\nProva S9-03";
  await hours.fill(temp);
  await button(manager,"Salva contatti").click();
  await expect(manager.getByRole("status")).toContainText("Contatti aggiornati");
  try {
    await patient.reload();
    await expect(patient.locator("article")).toContainText("Prova S9-03");
  } finally {
    await button(manager,"Modifica").click();
    await expect(hours).toHaveValue(temp);
    await hours.fill(before);
    await button(manager,"Salva contatti").click();
    await expect(manager.getByRole("status")).toContainText("Contatti aggiornati");
  }
  await patient.reload();
  await expect(patient.locator("article")).not.toContainText("Prova S9-03");
  expect(external).toEqual([]);
  process.stdout.write("Contatti, accesso dopo dimissione, modifica e ripristino OK\n");
} finally { await browser.close(); }
