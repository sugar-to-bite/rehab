import {chromium,expect} from "@playwright/test";
import {createClient} from "@supabase/supabase-js";
import {readFileSync} from "node:fs";
import process from "node:process";
import {admin,checked,demo,origin} from "./local.mjs";

expect(demo).toBe(true);
const passwords=JSON.parse(readFileSync(".s8-demo/credentials.json","utf8"));
// Only fixture discovery uses service credentials. Assertions use ordinary sessions.
const clinics=checked(await admin.from("practices").select("slug,id").order("slug"));
expect(clinics.map(c=>c.slug)).toEqual(["aurora","bosco"]);
for (const clinic of clinics) {
  const rows=checked(await admin.from("clinic_accounts").select("email,alias,user_id").eq("practice_id",clinic.id));
  clinic.accounts=Object.fromEntries(rows.map(a=>[a.email.split("@")[0],a]));
  clinic.cards=checked(await admin.from("patient_cards").select("id,email,therapist_id").eq("practice_id",clinic.id));
  clinic.card=clinic.cards.find(c=>c.email==="paziente1@example.test").id;
  expect(clinic.cards).toHaveLength(15);
}
const client=()=>createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,
  {auth:{persistSession:false,autoRefreshToken:false}});
async function denied(request,label) {
  const {error,data}=await request;
  if (error) expect(error.code,label).toBe("42501");
  else expect(data,label).toEqual([]);
}
async function api(c,other,role) {
  const db=client();
  const user=c.accounts[role];
  const password=passwords[c.slug+"-"+role];
  expect(user.user_id).not.toBe(other.accounts[role].user_id);
  checked(await db.auth.signInWithPassword({email:user.alias,password}));
  const rpc=(name,args={},studio=c.id)=>db.rpc(name,{studio,...args});
  const assigned=c.cards.filter(card=>card.therapist_id===user.user_id);
  const ids=checked(await db.from("patient_cards").select("id")).map(r=>r.id).sort();
  expect(ids).toEqual(assigned.map(r=>r.id).sort());
  const assessments=checked(await db.from("clinical_assessments").select("card_id"));
  expect(assessments.every(a=>ids.includes(a.card_id))).toBe(true);
  if (role.startsWith("fisio")) expect(assessments.length).toBeGreaterThan(0);
  expect(checked(await db.from("practice_memberships").select("practice_id"))).toEqual([{practice_id:c.id}]);
  for (const [name,args,allowed] of [
    ["clinic_dashboard",{},role==="admin"],
    ["patient_profile",{},role==="paziente1"],
    ["patient_journey",{},role==="paziente1"],
    ["access_console",{operation:"overview",body:{}},role==="admin"],
    ["clinic_review",{card:c.card},role==="admin"],
    ["reception",{operation:"list",body:{}},role==="segreteria"],
    ["read_plans",{card:c.card},role==="fisio1"],
    ["sessions",{card:c.card},role==="fisio1"],
    ["read_plans",{card:null},role==="paziente1"],
    ["sessions",{card:null},role==="paziente1"],
  ]) {
    const label=[c.slug,role,name,args.card].join(" ");
    if (allowed) {
      const data=checked(await rpc(name,args));
      if (name==="clinic_dashboard") expect(data.patients).toBe(c.cards.length);
      else if (name==="patient_journey") {
        expect(data).toHaveLength(2);
        expect(data[0].published).toBeTruthy();
        expect(data[0].id).toBe(checked(await rpc("read_plans",{card:null}))[0].current.id);
      }
      else if (name==="patient_profile") expect(data).toEqual({name:expect.any(String),email:"paziente1@example.test",archived:false});
      else if (name==="clinic_review") expect(data.patient.id).toBe(c.card);
      else if (name==="access_console") expect(data.members.every(m=>m.role!=="patient")).toBe(true);
      else if (name==="reception") expect(data.cards.map(r=>r.id).sort()).toEqual(c.cards.map(r=>r.id).sort());
      else expect(data.length,label).toBeGreaterThan(0);
    } else await denied(rpc(name,args),label);
    const foreign=args.card ? {card:other.card} : args;
    await denied(rpc(name,foreign,other.id),label+" foreign clinic");
    if (args.card) await denied(rpc(name,foreign),label+" foreign card");
  }
  await denied(db.from("clinical_assessments").select("card_id").eq("card_id",other.card),"foreign notes");
  await denied(db.from("clinic_accounts").select("alias"),"private aliases");
}

async function ui(browser,c,other,role) {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const home=origin+"/area/"+c.id;
  const foreign=origin+"/area/"+other.id;
  await page.goto(origin+"/area/clinica/"+c.slug);
  await page.locator("[name=email]").fill(c.accounts[role].email);
  await page.locator("[name=password]").fill(passwords[c.slug+"-"+role]);
  await page.getByRole("button",{name:"Accedi",exact:true}).click();
  await page.waitForURL(home);
  await expect(page.locator('dl[aria-label="Indicatori della clinica"]')).toHaveCount(role==="admin"?1:0);
  const access=async (url,allowed)=>{
    const response=await page.goto(url);
    expect(response.status(),role+" "+url).toBe(allowed?200:404);
  };
  await access(home+"/amministrazione",role==="admin");
  await access(home+"/pazienti/"+c.card,role==="admin" || role==="fisio1");
  if (role==="admin") await expect(page.getByText("Sola lettura · Amministratore")).toBeVisible();
  if (role==="fisio1") await expect(page.getByRole("heading",{name:"Alex Riva",exact:true})).toBeVisible();
  for (const url of [foreign,foreign+"/amministrazione",foreign+"/pazienti/"+other.card,home+"/pazienti/"+other.card])
    await access(url,false);
  await access(home,true);
  await page.close();
}

const browser=await chromium.launch();
try {
  for (const c of clinics) {
    const other=clinics.find(x=>x!==c);
    for (const role of ["admin","segreteria","fisio1","fisio2","paziente1"]) {
      await api(c,other,role);
      await ui(browser,c,other,role);
      process.stdout.write(c.slug+" "+role+" UI/API OK\n");
    }
  }
} finally {
  await browser.close();
}
