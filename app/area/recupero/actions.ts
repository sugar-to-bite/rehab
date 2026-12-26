"use server";
import { serverClient } from "@/lib/auth/server";
import { mailSettings, patientConfirmationAllowed } from "@/lib/auth/mail";
import { redirect } from "next/navigation";
import { accountFor, clinicMode } from "@/lib/auth/clinic";

function address(form: FormData) {
  return String(form.get("email") ?? "").trim().toLowerCase();
}

export async function requestCode(confirm: boolean, form: FormData) {
  if ((await clinicMode())) redirect("/area/accesso");
  const email = address(form);
  if (confirm ? patientConfirmationAllowed(email) : mailSettings(email)) {
    const db = await serverClient(true, true);
    if (confirm) await db.auth.resend({ type: "signup", email });
    else await db.auth.resetPasswordForEmail(email);
  }
  redirect("/area/recupero?inviata=1" + (confirm ? "&conferma=1" : ""));
}

const invalid = "Codice non valido, scaduto o già usato. Verifica email e codice o richiedine uno nuovo.";

async function verify(form: FormData, type: "signup" | "recovery") {
  if ((await clinicMode())) return null;
  const email = address(form);
  const token = String(form.get("token") ?? "").trim();
  const allowed = type === "signup" ? patientConfirmationAllowed(email) : mailSettings(email);
  if (!allowed || !/^\d{8}$/.test(token)) return null;
  const db = await serverClient(true, true);
  const { data, error } = await db.auth.verifyOtp({ email, token, type });
  return error || !data.session ? null : db;
}

export async function confirmEmail(form: FormData) {
  const db = await verify(form, "signup");
  if (!db) return invalid;
  await db.auth.signOut({ scope: "local" });
  redirect("/area/accesso?confermata=1");
}

export async function clinicCode(slug:string, form:FormData) {
  const account = await accountFor(slug,form);
  if (account) {
    const db = await serverClient(true,true);
    await db.auth.resetPasswordForEmail(account.alias);
  }
  redirect("/area/clinica/"+slug+"?modo=recovery&inviata=1");
}

async function verifyClinic(form:FormData,slug:string,type:"invite"|"recovery") {
  if (type !== "invite" && type !== "recovery") return null;
  const token = String(form.get("token") ?? "").trim();
  if (!/^\d{8}$/.test(token)) return null;
  const account = await accountFor(slug,form,type === "invite");
  if (!account) return null;
  const db = await serverClient(true,true);
  const {data,error} = await db.auth.verifyOtp({email:account.alias,token,type});
  if (error || !data.session) return null;
  if (!data.user || (account.user_id ? data.user.id !== account.user_id : data.user.email !== account.alias)) {
    await db.auth.signOut({scope:"local"});
    return null;
  }
  return { db, pending: account.user_id ? null : account.practice_id };
}

export async function finishReset(form: FormData, slug?:string, type:"invite"|"recovery"="recovery") {
  const password = String(form.get("password") ?? "");
  if (password.length < 12 || password !== form.get("confirm"))
    return "Usa almeno 12 caratteri e verifica che le password coincidano.";
  const verified = slug ? await verifyClinic(form,slug,type) : null;
  const db = slug ? verified?.db : await verify(form, "recovery");
  if (!db) return invalid;
  const updated = await db.auth.updateUser({ password });
  const activation = !updated.error && verified?.pending
    ? await db.rpc("activate_clinic", {studio: verified.pending})
    : null;
  const logout = await db.auth.signOut({
    scope: updated.error ? "local" : "global",
  });
  if (activation?.error)
    return "Invito scaduto o revocato. Chiedi un nuovo invito alla clinica.";
  if (updated.error)
    return "Password non aggiornata. Richiedi un nuovo codice e scegli una password diversa.";
  if (logout.error)
    return "Password aggiornata. Non è stato possibile confermare la disconnessione da tutti i dispositivi.";
  if (slug) redirect("/area/clinica/"+slug+"?esito="+type);
  redirect("/area/accesso?recuperata=1");
}
