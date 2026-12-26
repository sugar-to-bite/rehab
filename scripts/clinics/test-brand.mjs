import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import process from "node:process";
import {brandMail} from "./brand-mail.mjs";

const brands=JSON.parse(readFileSync("lib/clinic-brands.json","utf8"));
const credentials=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const mailpit="http://127.0.0.1:58424/api/v1";
const email="paziente1@example.test";

function luminance(hex) {
  const values=hex.slice(1).match(/../g).map(pair=>Number.parseInt(pair,16)/255)
    .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  return values[0]*0.2126+values[1]*0.7152+values[2]*0.0722;
}
function contrast(a,b) {
  const [lo,hi]=[luminance(a),luminance(b)].sort((x,y)=>x-y);
  return (hi+0.05)/(lo+0.05);
}
const browser=await chromium.launch();
try {
  for (const [slug,name] of [["aurora","Clinica Aurora"],["bosco","Clinica Bosco"]]) {
    const b=brands[slug];
    const minimum=Math.min(contrast(b.action,"#ffffff"),contrast(b.ink,"#ffffff"),
      contrast(b.ink,b.tint),contrast(b.ink,b.accent),contrast("#065257",b.tint));
    expect(minimum).toBeGreaterThanOrEqual(4.5);
    const page=await browser.newPage({viewport:{width:320,height:780}});
    const url="http://127.0.0.1:3119/area/clinica/"+slug;
    async function check() {
      const brand=page.locator("[data-clinic]");
      await expect(brand).toHaveAttribute("data-clinic",slug);
      await expect(brand).toHaveText(name);
      await expect(brand.locator("path").first()).toHaveAttribute("d",b.mark);
      await expect(page.getByText("Powered by RE.HAB",{exact:true})).toBeVisible();
      expect(await page.locator("html").evaluate(el=>el.scrollWidth)).toBe(320);
    }
    await page.goto(url);
    await check();
    if (process.argv.includes("--preview")) await page.screenshot({path:".s8-demo/"+slug+"-login.png"});
    await page.locator("[name=email]").fill(email);
    await page.locator("[name=password]").fill(credentials[slug+"-paziente1"]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    await expect(page.getByRole("navigation",{name:"Area paziente"})).toBeVisible({timeout:30000});
    await check();
    if (process.argv.includes("--preview")) {
      await page.setViewportSize({width:320,height:960});
      await page.screenshot({path:".s8-demo/"+slug+"-patient.png"});
      await page.setViewportSize({width:320,height:780});
    }
    for (const tab of ["Prossime sedute","Progressi","Percorso"]) {
      await page.getByRole("link",{name:tab,exact:true}).click();
      await expect(page.locator("h1")).toHaveText(tab);
      await check();
    }
    // A non-functional sample invitation, without modifying the S8-10 roster.
    const dest=url+"?modo=invite";
    const message=brandMail({slug,name,title:"Attiva account",url:dest,token:"00000000"});
    const sent=await globalThis.fetch(mailpit+"/send",{method:"POST",redirect:"error",
      headers:{"Content-Type":"application/json"},body:JSON.stringify({
        From:{Email:"accesso@example.test"},To:[{Email:"anteprima@example.test"}],...message,
      })});
    expect(sent.ok).toBe(true);
    const {ID}=await sent.json();
    const mail=await (await globalThis.fetch(mailpit+"/message/"+ID)).json();
    expect(mail.Subject).toBe(name+" · Attiva account");
    expect(mail.Text).toContain(dest);
    expect(mail.Text).toContain("Powered by RE.HAB");
    expect(mail.HTML).toContain(b.action);
    await page.setContent(mail.HTML);
    await expect(page.locator("body")).toContainText(name);
    await expect(page.locator("a")).toHaveAttribute("href",dest);
    expect(await page.locator("img").evaluate(el=>el.naturalWidth)).toBe(48);
    if (process.argv.includes("--preview")) await page.screenshot({path:".s8-demo/"+slug+"-mail.png"});
    await page.locator("a").click();
    await expect(page.locator("h2")).toHaveText("Attiva il tuo account");
    await check();
    await page.close();
    process.stdout.write(name+" · accesso, paziente e Mailpit OK · contrasto minimo "+minimum.toFixed(2)+"\n");
  }
} finally { await browser.close(); }
