"use server";
import { serverClient } from "@/lib/auth/server";
import { mailSettings, patientConfirmationAllowed } from "@/lib/auth/mail";
import { redirect } from "next/navigation";

function address(form: FormData) {
  return String(form.get("email") ?? "").trim().toLowerCase();
}

export async function requestCode(confirm: boolean, form: FormData) {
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

export async function finishReset(form: FormData) {
  const password = String(form.get("password") ?? "");
  if (password.length < 12 || password !== form.get("confirm"))
    return "Usa almeno 12 caratteri e verifica che le password coincidano.";
  const db = await verify(form, "recovery");
  if (!db) return invalid;
  const updated = await db.auth.updateUser({ password });
  const logout = await db.auth.signOut({
    scope: updated.error ? "local" : "global",
  });
  if (updated.error)
    return "Password non aggiornata. Richiedi un nuovo codice e scegli una password diversa.";
  if (logout.error)
    return "Password aggiornata. Non è stato possibile confermare la disconnessione da tutti i dispositivi.";
  redirect("/area/accesso?recuperata=1");
}
