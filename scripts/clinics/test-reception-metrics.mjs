import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";

const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const browser=await chromium.launch();
try {
  for (const [slug,active] of [["aurora",8],["bosco",7]]) {
    const page=await browser.newPage();
    await page.goto("http://127.0.0.1:3119/area/clinica/"+slug);
    await page.locator("[name=email]").fill("segreteria@example.test");
    await page.locator("[name=password]").fill(passwords[slug+"-segreteria"]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    const stats=page.locator("dl").filter({hasText:"Pazienti con percorso attivo"});
    await expect(stats.locator("dt")).toHaveCount(2,{timeout:30000});
    await expect(stats.locator("dd").first()).toHaveText(String(active));
    expect(Number(await stats.locator("dd").last().innerText())).toBeLessThanOrEqual(active);
    await expect(page.getByRole("button",{name:"Nuovo paziente"})).toBeVisible();
    await expect(page.getByText(/Percorso dimostrativo|Valutazione dimostrativa|Sedute e feedback/)).toHaveCount(0);
    for (const width of [1440,820,390,320]) {
      await page.setViewportSize({width,height:844});
      await expect.poll(()=>page.locator("html").evaluate(root=>root.scrollWidth)).toBe(width);
    }

    await page.close();
  }
} finally { await browser.close(); }
