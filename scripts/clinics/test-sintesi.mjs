import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import process from "node:process";

const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const browser=await chromium.launch();
const url="http://127.0.0.1:3119/area/clinica/aurora";
try {
  for (const role of ["admin","segreteria","fisio1","paziente1","paziente15"]) {
    const patient=role.startsWith("paziente");
    const page=await browser.newPage();
    await page.goto(url);
    await page.locator("[name=email]").fill(role+"@example.test");
    await page.locator("[name=password]").fill(passwords["aurora-"+role]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    const nav=page.getByRole("navigation",{name:patient?"Area paziente":"Area clinica"});
    await expect(nav).toBeVisible({timeout:30000});
    for (const width of [1440,820,390,320]) {
      await page.setViewportSize({width,height:844});
      await expect.poll(()=>page.locator("html").evaluate(root=>root.scrollWidth)).toBe(width);
      expect(await nav.locator("a").evaluateAll(links=>links.every(a=>a.getBoundingClientRect().height>=44))).toBe(true);
      if (process.argv.includes("--preview") && width===(patient?390:1440))
        await page.screenshot({path:".s8-demo/"+role+".png"});
    }
    const link=nav.getByRole("link",{name:patient?"Prossime sedute":role==="segreteria"?"Anagrafiche":"Pazienti",exact:true});
    await link.focus();
    await page.keyboard.press("Enter");
    if (patient) {
      await expect(link).toHaveAttribute("aria-current","page");
      for (const title of ["Progressi","Percorso","Oggi"]) {
        await nav.getByRole("link",{name:title,exact:true}).click();
        await expect(page.locator("h1")).toHaveText(title);
      }
      await expect(page.locator("main")).toContainText(role==="paziente1"?"Ginocchio · continuità del movimento":"Nessun piano pubblicato");
      const instruction=page.getByRole("link",{name:/Istruzioni per/}).first();
      if (await instruction.count()) {
        await instruction.click();
        await expect(page.locator('[id^="exercise-"]:target')).toBeVisible();
      }
    } else {
      if (role==="fisio1") {
        await expect(link).toHaveAttribute("aria-current","page");
        await expect(page.getByRole("heading",{name:"Pazienti assegnati"})).toBeVisible();
      } else await expect(page.locator(":target")).toBeVisible();
      await expect(nav.getByText("Amministrazione")).toHaveCount(role==="admin"?1:0);
    }
    await page.close();
    process.stdout.write(role+" OK\n");
  }
} finally { await browser.close(); }
