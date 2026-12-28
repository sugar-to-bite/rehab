import {chromium,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import process from "node:process";
import {admin,checked,demo,origin,mailpit} from "./local.mjs";

expect(demo).toBe(true);
const credentials=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
const reset=()=>execFileSync(process.execPath,["scripts/clinics/reset-demo.mjs"],{stdio:"inherit"});
async function snapshot() {
  const clinics=checked(await admin.from("practices").select("slug,id").order("slug"));
  expect(clinics.map(c=>c.slug)).toEqual(["aurora","bosco"]);
  const result=[];
  for (const {id,slug} of clinics) {
    const accounts=checked(await admin.from("clinic_accounts").select("email,user_id").eq("practice_id",id));
    const staff=checked(await admin.from("practice_memberships").select("role").eq("practice_id",id));
    const cards=checked(await admin.from("patient_cards").select("email,full_name,therapist_id,archived")
      .eq("practice_id",id).order("email"));
    expect(cards).toHaveLength(15);
    expect(cards.filter(c=>c.archived)).toHaveLength(slug==="aurora"?2:3);
    expect(staff.map(m=>m.role).sort()).toEqual(["admin","secretary",...Array(15).fill("patient"),
      ...Array(slug==="aurora"?3:2).fill("therapist")].sort());
    result.push(cards.map(({therapist_id,...card})=>({...card,owner:accounts.find(a=>a.user_id===therapist_id).email})));
  }
  return result;
}
reset();
const before=await snapshot();
expect(checked(await admin.from("patient_cards").update({full_name:"Modifica demo"})
  .eq("email","paziente1@example.test").select("id"))).toHaveLength(2);
reset();
expect(await snapshot()).toEqual(before);
expect(checked(await admin.auth.admin.listUsers({perPage:100})).users).toHaveLength(39);
expect((await (await globalThis.fetch(mailpit+"/messages")).json()).total).toBe(0);
const browser=await chromium.launch();
try {
  for (const [slug,login,content] of [
    ["aurora","segreteria","Anagrafiche pazienti"],["bosco","segreteria","Anagrafiche pazienti"],
    ["aurora","paziente1","Ginocchio · continuità del movimento"],["bosco","paziente15","Nessun piano pubblicato"],
  ]) {
    const page=await browser.newPage({viewport:{width:390,height:840}});
    await page.goto(origin+"/area/clinica/"+slug);
    await page.locator("[name=email]").fill(login+"@example.test");
    await page.locator("[name=password]").fill(credentials[slug+"-"+login]);
    await page.getByRole("button",{name:"Accedi",exact:true}).click();
    await expect(page.locator("main")).toContainText(content,{timeout:20000});
    expect((await page.context().cookies()).some(c=>c.name.startsWith("rehab-demo-auth"))).toBe(true);
    await page.reload();
    await expect(page.locator("main")).toContainText(content);
    if (login==="segreteria") await expect(page.locator("article")).toHaveCount(15);
    await page.close();
  }
  process.stdout.write("Ripristino, credenziali, conteggi e accessi nelle due cliniche OK\n");
} finally {
  await browser.close();
}
