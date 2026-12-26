import { chromium, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync,writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import process from "node:process";
import { admin, checked, mailpit, origin } from "./local.mjs";

const file = ".s8-local/credentials.json";
const passwords = JSON.parse(readFileSync(file,"utf8"));
const studio = checked(await admin.from("practices").select("id").eq("slug","aurora").single()).id;
const path = origin+"/area/clinica/aurora";
const home = origin+"/area/"+studio;
const browser = await chromium.launch();
const button = (parent,name) => parent.getByRole("button",{name,exact:true});
const log = msg => process.stdout.write(msg+"\n");
const account = async email => checked(await admin.from("clinic_accounts").select("alias,user_id")
  .eq("practice_id",studio).eq("email",email).maybeSingle());
const manager = await browser.newPage();
const dialog = manager.getByRole("dialog");
const row = email => manager.getByRole("heading",{name:email,exact:true}).locator("../..");

async function login(page,who) {
  await page.goto(path);
  await page.locator("[name=email]").fill(who+"@example.test");
  await page.locator("[name=password]").fill(passwords["aurora-"+who]);
  await button(page,"Accedi").click();
  await page.waitForURL(home,{timeout:10000});
}

async function invite(email,role) {
  await button(manager,"Invita personale").click();
  await dialog.locator("[name=email]").fill(email);
  await dialog.locator("[name=role]").selectOption(role);
  await button(dialog,"Invia invito").click();
  await expect(dialog).toHaveCount(0);
  await expect(manager.locator("main p[role=status]")).toContainText(email);
}

async function activate(page,who,role) {
  const email = who+"@example.test";
  const entry = await account(email);
  if (!entry?.user_id) {
    if (!entry) await invite(email,role);
    const messages = (await (await globalThis.fetch(mailpit+"/messages?limit=100")).json()).messages;
    const mail = messages.find(m=>m.To[0].Address===email && m.Subject==="Clinica Aurora · Attiva account");
    if (!mail) throw new Error("Invito non ricevuto");
    const body = (await (await globalThis.fetch(mailpit+"/message/"+mail.ID)).json()).Text;
    const token = body.match(/Codice: (\d{8})/)[1];
    passwords["aurora-"+who] = randomUUID();
    writeFileSync(file,JSON.stringify(passwords,null,2),{mode:0o600});
    await page.goto(path+"?modo=invite");
    await page.locator("[name=email]").fill(email);
    await page.locator("[name=token]").fill(token);
    for (const field of ["password","confirm"])
      await page.locator("[name="+field+"]").fill(passwords["aurora-"+who]);
    await button(page,"Attiva account").click();
    await page.waitForURL(path+"?esito=invite",{timeout:10000});
  }
  await login(page,who);
  const member = checked(await admin.from("practice_memberships").select("role,is_admin")
    .eq("user_id",(await account(email)).user_id).single());
  expect(member).toEqual({role,is_admin:false});
  await manager.reload();
  await expect(row(email)).toBeVisible();
  log(who+" attivo");
}

async function command(email,label) {
  await button(row(email),label).click();
  await button(dialog,label).click();
  await expect(dialog).toHaveCount(0);
}

try {
  await login(manager,"admin");
  await manager.goto(home+"/amministrazione");
  for (const [who,role] of [["staff-a","therapist"],["staff-b","therapist"],["staff-c","secretary"]]) {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    await activate(page,who,role);
    const email = who+"@example.test";
    const client = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,
      {auth:{persistSession:false,autoRefreshToken:false}});
    checked(await client.auth.signInWithPassword({email:(await account(email)).alias,password:passwords["aurora-"+who]}));
    const membership = async () => checked(await client.from("practice_memberships").select("role"));
    expect(await membership()).toHaveLength(1);
    expect((await client.rpc("access_console",{studio,operation:"invite",
      body:{role:"therapist",email:"denied@example.test"}})).error?.code).toBe("42501");
    await command(email,"Sospendi accesso");
    try {
      expect(await membership()).toHaveLength(0);
      await page.reload();
      await expect(page.locator("main")).toContainText("Accesso non più attivo");
    } finally {
      await command(email,"Riattiva accesso");
    }
    expect(await membership()).toHaveLength(0);
    await login(page,who);
    await page.close();
    log(who+" sospensione, blocco e nuovo accesso OK");
  }
} finally {
  await browser.close();
}
