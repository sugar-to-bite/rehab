import process from "node:process";
import console from "node:console";
import assert from "node:assert/strict";
import { mail, mailSettings, patientConfirmationAllowed } from "../lib/auth/mail.ts";

const address = "test@example.test";
Object.assign(process.env, {
  SUPABASE_URL: "https://example.test",
  REHAB_TEST_EMAIL: address,
  REHAB_APP_URL: "https://app.example.test",
  RESEND_API_KEY: "",
  VERCEL_ENV: "production",
  REHAB_PATIENT_CONFIRMATIONS: "",
});
assert.equal(patientConfirmationAllowed("patient@example.test"), false);
process.env.REHAB_PATIENT_CONFIRMATIONS = "gmail";
assert.equal(patientConfirmationAllowed("patient@example.test"), true);
assert.equal(patientConfirmationAllowed("a@b.test,c@d.test"), false);
assert.equal(mailSettings("patient@example.test"), null);
delete process.env.REHAB_PATIENT_CONFIRMATIONS;
assert.equal(mailSettings(address), null);
process.env.RESEND_API_KEY = "fake";
assert.equal(mailSettings(address)?.local, false);
process.env.VERCEL_ENV = "preview";
process.env.VERCEL_URL = "rehab-preview.vercel.app";
assert.equal(mailSettings(address)?.origin, "https://rehab-preview.vercel.app");
for (const host of ["", "other.test", "rehab.vercel.app/path", "rehab.vercel.app@other.test"]) {
  process.env.VERCEL_URL = host;
  assert.equal(mailSettings(address), null);
}
process.env.VERCEL_ENV = "production";
assert.equal(mailSettings("other@example.test"), null);
assert.equal(mailSettings(address + ",other@example.test"), null);
for (const origin of ["", "http://example.test", "https://example.test/path", "https://example.test@evil.test"]) {
  process.env.REHAB_APP_URL = origin;
  assert.equal(mailSettings(address), null);
}
process.env.SUPABASE_URL = "http://127.0.0.1:56321";
process.env.REHAB_APP_URL = "http://localhost:3000";
assert.equal(mailSettings(address)?.local, true);
globalThis.fetch = async (url, options) => {
  assert.equal(url, "http://127.0.0.1:56324/api/v1/send");
  const body = JSON.parse(options.body);
  assert.equal(body.To[0].Email, address);
  assert.ok(body.Text.endsWith("/area/professionista#fake"));
  return new globalThis.Response(null, {status:503});
};
await assert.rejects(mail(address,"fake"), /Invio non riuscito/);
console.log("OK · origini, configurazione, destinatario, errore di invio");
