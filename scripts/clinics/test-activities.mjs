import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import process from "node:process";

const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const browser=await chromium.launch();
try {
  for (const slug of ["aurora","bosco"]) for (const role of ["fisio1","fisio2"]) {
    const page=await browser.newPage();
    await page.goto("http://127.0.0.1:3119/area/clinica/"+slug);
    await page.locator("[name=email]").fill(role+"@example.test");
    await page.locator("[name=password]").fill(passwords[slug+"-"+role]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    const tasks=page.getByRole("complementary",{name:"Attività da svolgere"});
    await expect(tasks).toBeVisible({timeout:30000});
    await expect(tasks.getByRole("alert")).toHaveCount(0);
    await expect(page.getByText("Anteprima · dati fittizi")).toBeVisible();
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    for (const width of [1440,820,390,320]) {
      await page.setViewportSize({width,height:844});
      await expect.poll(()=>page.locator("html").evaluate(root=>root.scrollWidth)).toBe(width);
    }
    const links=await tasks.locator("a").evaluateAll(rows=>rows.map(a=>a.href));
    expect(new Set(links).size).toBe(links.length);
    const nav=page.getByRole("navigation",{name:"Area clinica"});
    await nav.getByRole("link",{name:"Pazienti"}).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("searchbox")).toBeVisible();
    const assigned=await page.getByRole("link",{name:/Apri scheda di/}).evaluateAll(rows=>rows.map(a=>a.href));
    for (const href of links) expect(assigned).toContain(href);
    await nav.getByRole("link",{name:"Attività"}).click();
    await expect(tasks).toBeVisible();
    if (links.length) {
      await tasks.getByRole("link").first().click();
      await page.waitForURL(links[0]);
      await expect(page.getByRole("heading",{level:1})).toBeVisible();
    }
    process.stdout.write(slug+" "+role+" "+links.length+" attività OK\n");
    await page.close();
  }
} finally { await browser.close(); }
