import { createServer } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { spawn } from "node:child_process";
import process from "node:process";
import { admin, checked, mailpit, origin, demo } from "./local.mjs";
import { brandMail } from "./brand-mail.mjs";

// Docker reaches only this signed hook. Next listens on loopback.
const secret = Buffer.from(process.env.S8_SECRET.split("_")[1], "base64");
if (secret.length !== 32) throw new Error("Chiave hook non valida");
const hook = createServer(async (req, res) => {
  try {
    if (req.method !== "POST" || req.url !== "/api/clinic-mail")
      return res.writeHead(404).end();
    let body = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 65536) return res.writeHead(413).end();
    }
    const id = req.headers["webhook-id"];
    const time = req.headers["webhook-timestamp"];
    const sig = createHmac("sha256", secret).update([id,time,body].join(".")).digest();
    const valid = req.headers["webhook-signature"]?.split(" ").some(item => {
      if (!item.startsWith("v1,")) return false;
      const actual = Buffer.from(item.slice(3),"base64");
      return actual.length === sig.length && timingSafeEqual(sig,actual);
    });
    if (!valid || !(Math.abs(Date.now()/1000 - Number(time)) < 300))
      return res.writeHead(403).end();
    const { user, email_data: data } = JSON.parse(body);
    const action = data.email_action_type;
    if (!["invite","recovery"].includes(action) || !/^\d{8}$/.test(data.token))
      return res.writeHead(403).end();
    const account = checked(await admin.from("clinic_accounts")
      .select("email,user_id,practices!inner(slug,name)").eq("alias",user.email).single());
    if ((account.user_id && account.user_id !== user.id) || !account.email.endsWith("@example.test"))
      return res.writeHead(403).end();
    const {slug,name} = account.practices;
    const title = action === "invite" ? "Attiva account" : "Recupera password";
    const url = origin + "/area/clinica/" + slug + "?modo=" + action;
    const response = await globalThis.fetch(mailpit+"/send",{
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ From:{Email:"accesso@example.test"}, To:[{Email:account.email}],
        ...brandMail({slug,name,title,url,token:data.token}) }),
    });
    if (!response.ok) return res.writeHead(502).end();
    res.setHeader("Content-Type","application/json");
    res.end("{}");
  } catch {
    res.writeHead(500).end();
  }
});
hook.listen(demo ? 3118 : 3108,"0.0.0.0",() => {
  const env = {...process.env};
  delete env.S8_SECRET;
  env.NEXT_TELEMETRY_DISABLED="1";
  const next = spawn(process.execPath,["node_modules/next/dist/bin/next","dev","-H","127.0.0.1","-p",new globalThis.URL(origin).port],
    {stdio:"inherit",env});
  next.on("exit",code => { hook.close(); process.exitCode = code ?? 1; });
});
