import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import process from "node:process";

const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const browser=await chromium.launch();
try {
  for (const [slug,number,title] of [
    ["aurora",1,"Seduta di oggi"],["aurora",15,"Nessun piano pubblicato"],
    ["bosco",10,"Percorso concluso"],["bosco",1,"Seduta di oggi"],
    ["aurora",2,"Seduta di oggi"],["bosco",2,"Seduta di oggi"],
  ]) {
    const role="paziente"+number;
    const page=await browser.newPage({viewport:{width:390,height:844}});
    await page.goto("http://127.0.0.1:3119/area/clinica/"+slug);
    await page.locator("[name=email]").fill(role+"@example.test");
    await page.locator("[name=password]").fill(passwords[slug+"-"+role]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    const link=name=>page.getByRole("link",{name,exact:true});
    await expect(page.getByRole("heading",{name:title,exact:true})).toBeVisible({timeout:30000});
    await expect(page.getByText("Calendario",{exact:true})).toHaveCount(0);
    for (const name of ["Oggi","Prossime sedute","Progressi","Percorso","Profilo"]) {
      await link(name).click();
      await expect(page.locator("h1")).toHaveText(name,{timeout:15000});
      for (const width of [320,390,820]) {
        await page.setViewportSize({width,height:844});
        await expect.poll(()=>page.locator("html").evaluate(root=>root.scrollWidth)).toBe(width);
        expect(await page.locator("nav a").evaluateAll(links=>links.length===4 && links.every(a=>a.getBoundingClientRect().height>=44))).toBe(true);
      }
      if (name==="Progressi") {
        await expect(page.getByRole("heading",{name:/^Feedback inviati/})).toBeVisible();
        await expect(page.getByRole("heading",{name:"Storico delle pubblicazioni",exact:true})).toHaveCount(0);
        const preview=page.locator("summary").filter({hasText:"Indicatori di esempio"});
        if (number<=2) {
          await expect(page.getByRole("heading",{name:/Feedback inviati · [1-9]/})).toBeVisible();
          await expect(preview).toContainText("Anteprima · dati fittizi");
          await preview.focus();
          await page.keyboard.press("Enter");
          await expect(page.getByText(/Aderenza · 4 sedute/)).toBeVisible();
        } else await expect(preview).toHaveCount(0);
        if (number===10) await expect(page.getByRole("button",{name:/seduta|feedback/i})).toHaveCount(0);
      } else if (name==="Percorso") {
        await expect(page.getByRole("heading",{name:"Storico delle pubblicazioni",exact:true})).toHaveCount(number===15?0:1);
        await expect(page.getByText(/Bozza|In revisione|Indicatori di esempio/)).toHaveCount(0);
        if (number===15) await expect(page.getByText("Nessun piano pubblicato attivo")).toBeVisible();
        if (number===10) await expect(page.getByText("Piano concluso")).toBeVisible();
        if (number<=2) await expect(page.locator('[id^="exercise-"]').first()).toBeVisible();
        if (number===2) await expect(page.getByText("Piano concluso",{exact:true})).toBeVisible();
      } else if (name==="Profilo") {
        await expect(page.getByText(role+"@example.test",{exact:true})).toBeVisible();
        if (number<=2) await expect(page.getByText(number===1?"Alex Riva":"Giulia Serra",{exact:true})).toBeVisible();
      } else if (number>2) {
        await expect(page.getByRole("heading",{name:title,exact:true})).toBeVisible();
        await expect(page.getByRole("button",{name:/seduta|feedback/i})).toHaveCount(0);
      } else if (name==="Prossime sedute") {
        await expect(page.getByRole("region",{name:"Calendario delle prossime sedute"})).toBeVisible();
      }
    }
    await link("Contatti").click();
    await expect(page.locator("h1")).toHaveText("Contatti",{timeout:30000});
    await expect(page.getByText(role+"@example.test",{exact:true})).toHaveCount(0);
    process.stdout.write(slug+" "+role+" OK\n");
    await page.close();
  }
} finally { await browser.close(); }
