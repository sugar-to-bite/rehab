"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, serverClient } from "@/lib/auth/server";

export async function managePatient(studio: string, operation: string, card: string | null, form?: FormData) {
  const { db } = await requireUser();
  const person = String(form?.get("person") ?? "").trim();
  const address = String(form?.get("email") ?? "").trim().toLowerCase();
  if (["create", "edit"].includes(operation) &&
    (!person || person.length > 100 || address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))) {
    return { error: "Verifica nome e indirizzo email." };
  }
  const { data, error } = await db.rpc("manage_card", { studio, operation, card, person, address });
  if (error) return { error: error.code === "23505" ? "Hai già una scheda con questa email. Controlla anche l’archivio." : "Operazione non riuscita. Aggiorna la pagina e riprova." };
  revalidatePath("/area/" + studio);
  return { token: operation === "invite" ? String(data) : null };
}

export async function joinPractice(secret: string, form: FormData) {
  const invalid = "Invito non valido, scaduto o destinato a un altro account. Chiedi un nuovo link al fisioterapista.";
  if (!/^[a-f0-9]{64}$/.test(secret)) return { error: invalid };
  const db = await serverClient(true);
  const { data: { user } } = await db.auth.getUser();
  if (!user) {
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (form.get("mode") === "register") {
      if (password.length < 12) return { error: "Usa almeno 12 caratteri per la password." };
      const { data: allowed } = await db.rpc("registration_allowed", {secret, address:email});
      if (!allowed) return { error: invalid };
      const { error } = await db.auth.signUp({ email, password });
      if (error) return { error: "Registrazione non disponibile. Chiedi allo studio di attivare il tuo account." };
      return { message: "Controlla la tua posta. Dopo la conferma, riapri il link e accedi per accettare l’invito." };
    }
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) return { error: "Accesso non riuscito. Verifica le credenziali e la conferma dell’email." };
  }
  const { data, error } = await db.rpc("accept_invite", { secret });
  if (error || !data) {
    if (!user) await db.auth.signOut({ scope: "local" });
    return { error: invalid };
  }
  revalidatePath("/area");
  redirect("/area/" + data);
}
