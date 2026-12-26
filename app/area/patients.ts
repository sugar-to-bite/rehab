"use server";
import { clinicMode } from "@/lib/auth/clinic";

import { mailSettings, patientConfirmationAllowed } from "@/lib/auth/mail";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, serverClient } from "@/lib/auth/server";

export async function managePatient(
  studio: string,
  operation: string,
  card: string | null,
  form?: FormData,
) {
  const { db } = await requireUser();
  if ((await clinicMode()) && operation === "invite")
    return { error: "Usa l’invito della clinica." };
  const person = String(form?.get("person") ?? "").trim();
  const address = String(form?.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (
    ["create", "edit"].includes(operation) &&
    (!person ||
      person.length > 100 ||
      address.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))
  ) {
    return { error: "Verifica nome e indirizzo email." };
  }
  if (operation === "terminate") {
    const { error } = await db.rpc("access_console", {
      studio,
      operation,
      body: { card },
    });
    if (error)
      return { error: "Assegnazione non disponibile. Ricarica la pagina." };
    revalidatePath("/area/" + studio, "layout");
    return { token: null };
  }
  const { data, error } = await db.rpc("manage_card", {
    studio,
    operation,
    card,
    person,
    address,
  });
  if (error)
    return {
      error:
        error.code === "23505"
          ? "Hai già una scheda con questa email. Controlla anche l’archivio."
          : "Operazione non riuscita. Aggiorna la pagina e riprova.",
    };
  revalidatePath("/area/" + studio);
  return { token: operation === "invite" ? String(data) : null };
}

export async function joinPractice(
  secret: string,
  form: FormData,
  staff = false,
) {
  const invalid =
    "Invito non valido, scaduto o destinato a un altro account. Chiedi un nuovo link allo studio.";
  if ((await clinicMode()) || !/^[a-f0-9]{64}$/.test(secret)) return { error: invalid };
  const db = await serverClient(true);
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) {
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (form.get("mode") === "register") {
      if (password.length < 12)
        return { error: "Usa almeno 12 caratteri per la password." };
      const { data: allowed } = await db.rpc(
        staff ? "staff_registration" : "registration_allowed",
        { secret, address: email },
      );
      if (!allowed || !(staff ? mailSettings(email) : patientConfirmationAllowed(email)))
        return { error: invalid };
      const { error } = await db.auth.signUp({ email, password });
      if (error)
        return {
          error:
            "Registrazione non disponibile. Chiedi allo studio di attivare il tuo account.",
        };
      return {
        message:
          "Controlla la tua posta. Inserisci il codice in Conferma email, poi riapri il link e accedi.",
      };
    }
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error)
      return {
        error:
          "Accesso non riuscito. Verifica le credenziali e la conferma dell’email.",
      };
  }
  const { data, error } = staff
    ? await db.rpc("access_console", {
        studio: null,
        operation: "accept",
        body: { token: secret },
      })
    : await db.rpc("accept_invite", { secret });
  if (error || !data || (staff && !data.studio)) {
    if (!user) await db.auth.signOut({ scope: "local" });
    return { error: invalid };
  }
  revalidatePath("/area");
  redirect("/area/" + (staff ? data.studio : data));
}
