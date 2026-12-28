import {chromium,expect as base} from "@playwright/test";
import {brandMail} from "./brand-mail.mjs";
import {readFileSync} from "node:fs";
import process from "node:process";

const browser=await chromium.launch();
const expect=base.configure({timeout:20000});
const brands=JSON.parse(readFileSync("lib/clinic-brands.json","utf8"));
try {
  for(const slug of ["aurora","bosco"]){
    const p=await browser.newPage({viewport:{width:320,height:780},reducedMotion:"reduce"});
    const url="http://127.0.0.1:3119/area/clinica/"+slug;
    const name=slug==="aurora"?"Clinica Aurora":"Clinica Bosco";
    await p.goto(url);
    await expect(p.locator("[data-clinic]")).toHaveText(name);
    await expect(p.locator("[data-clinic] path").first()).toHaveAttribute("d",brands[slug].mark);
    // Pause just the local form request to check the busy state before the error.
    const gate=Promise.withResolvers();
    let posts=0;
    await p.route(url,async route=>{
      if(route.request().method()==="POST"){
        posts++;
        await gate.promise;
      }
      await route.continue();
    });
    try {
      await p.locator("[name=email]").fill("tour-missing@example.test");
      await p.locator("[name=password]").fill("demo-invalid");
      await p.getByRole("button",{name:"Accedi",exact:true}).click();
      const busy=p.locator('form button[aria-busy="true"]');
      await expect(busy).toBeDisabled();
      await expect(busy.getByRole("status")).toContainText("Accesso");
    } finally { gate.resolve(); }
    await expect(p.locator("form").getByRole("alert")).toContainText("Accesso non riuscito");
    expect(posts).toBe(1);
    await expect(p.getByRole("button",{name:"Accedi",exact:true})).toBeEnabled();
    expect(await p.locator("html").evaluate(el=>el.scrollWidth)).toBe(320);
    const mail=brandMail({slug,name,title:"Attiva account",url:url+"?modo=invite",token:"00000000"});
    expect(mail.Subject).toBe(name+" · Attiva account");
    expect(mail.Text).toContain("Powered by RE.HAB");
    expect(mail.HTML).toContain(brands[slug].action);
    const preview=await browser.newPage({viewport:{width:390,height:844}});
    await preview.setContent(mail.HTML);
    await expect(preview.locator("a")).toHaveAttribute("href",url+"?modo=invite");
    await expect(preview.locator("body")).toContainText(name);
    expect(await preview.locator("img").evaluate(el=>el.naturalWidth)).toBe(48);
    await preview.close();
    await p.close();
    process.stdout.write(slug+" caricamento, errore e anteprima invito OK\n");
  }
} finally { await browser.close(); }
