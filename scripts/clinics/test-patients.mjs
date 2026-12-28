import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import process from "node:process";

const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const browser=await chromium.launch();
try {
  for (const slug of ["aurora","bosco"]) {
    const page=await browser.newPage();
    await page.goto("http://127.0.0.1:3119/area/clinica/"+slug);
    await page.locator("[name=email]").fill("fisio1@example.test");
    await page.locator("[name=password]").fill(passwords[slug+"-fisio1"]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    await page.getByRole("link",{name:"Pazienti",exact:true}).click();
    const search=page.getByRole("searchbox");
    const status=page.getByRole("combobox",{name:"Stato scheda"});
    const rows=page.locator("#pazienti article");
    await expect(search).toBeVisible();
    const total=await rows.count();
    await status.selectOption("archived");
    const archived=await rows.count();
    await expect(rows.filter({hasNotText:"Archiviata"})).toHaveCount(0);
    await status.selectOption("open");
    await expect(rows).toHaveCount(total-archived);
    await search.fill("PAZIENTE1@EXAMPLE.TEST");
    await expect(rows).toHaveCount(1);
    const code=(await rows.locator("small").innerText()).slice(-8);
    const name=await rows.locator("h3").innerText();
    await search.fill(name);
    await expect(rows).toHaveCount(1);
    await search.fill(code);
    await expect(rows).toHaveCount(1);
    for (const width of [1440,820,390,320]) {
      await page.setViewportSize({width,height:844});
      await expect.poll(()=>page.locator("html").evaluate(root=>root.scrollWidth)).toBe(width);
    }
    const open=rows.getByRole("link");
    await open.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.getByText("Scheda "+code,{exact:true})).toBeVisible();
    const history=page.getByRole("button",{name:"Storico",exact:true});
    await history.click();
    await expect(page.locator("summary").filter({hasText:"Ginocchio · continuità del movimento"}).first()).toBeVisible();
    await page.getByRole("link",{name:"← Pazienti"}).click();
    await expect(search).toHaveValue(code);
    await expect(status).toHaveValue("open");
    await open.click();
    await expect(history).toHaveAttribute("aria-pressed","true");
    await page.goBack();
    await expect(search).toHaveValue(code);
    await search.fill("nessun-risultato");
    await expect(rows).toHaveCount(0);
    await page.getByRole("button",{name:"Azzera filtri"}).click();
    await expect(rows).toHaveCount(total);
    await page.close();
    process.stdout.write(slug+" ricerca, filtri, scheda e storico OK\n");
  }
} finally { await browser.close(); }
