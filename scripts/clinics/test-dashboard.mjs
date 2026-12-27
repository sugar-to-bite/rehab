import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import process from "node:process";

const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const browser=await chromium.launch();
try {
  for (const [slug,expected] of [["aurora",["15","3","8","2"]],["bosco",["15","2","7","3"]]]) {
    const page=await browser.newPage();
    await page.goto("http://127.0.0.1:3119/area/clinica/"+slug);
    await page.locator("[name=email]").fill("admin@example.test");
    await page.locator("[name=password]").fill(passwords[slug+"-admin"]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    const counts=page.locator('dl[aria-label="Indicatori della clinica"] dd:first-of-type');
    await expect(counts).toHaveText(expected,{timeout:30000});
    const chart=page.getByRole("article",{name:"Andamento dei programmi"});
    const range=chart.getByRole("combobox");
    for (const width of [1440,1024,390,320]) {
      await page.setViewportSize({width,height:900});
      for (const title of ["Fidelizzazione","Ritorno","Riattivazione","Confronto tra fisioterapisti","Confronto tra protocolli"]) {
        const preview=page.getByRole("article",{name:title,exact:true});
        await expect(preview.getByText("Anteprima · dati fittizi",{exact:true})).toBeVisible();
        await expect(preview.locator("dd")).toHaveCount(title.endsWith("fisioterapisti")?2:3);
        expect(await preview.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      }
      if (process.argv.includes("--preview") && width===1440)
        await page.screenshot({path:".s8-demo/"+slug+"-dashboard.png"});
      await chart.locator("summary").focus();
      await page.keyboard.press("Enter");
      for (const [value,total] of [["months",6],["weeks",4]]) {
        await range.selectOption(value);
        await expect(chart.locator("tbody tr")).toHaveCount(total);
        expect(await page.locator("html").evaluate(el=>el.scrollWidth)).toBe(width);
      }
      await chart.locator("summary").click();
    }
    await page.getByRole("link",{name:/Apri scheda di Paziente1 Demo/}).first().click();
    await expect(page.getByText("Sola lettura · Amministratore")).toBeVisible({timeout:15000});
    await expect(page.getByRole("button",{name:"Modifica",exact:true})).toHaveCount(0);
    await page.close();
    process.stdout.write(slug+" dashboard, intervalli e sola lettura OK\n");
  }
} finally { await browser.close(); }
