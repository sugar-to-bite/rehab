"use server";

import { redirect } from "next/navigation";
import { serverClient } from "@/lib/auth/server";

export async function login(form: FormData) {
  const db = await serverClient(true);
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) redirect("/area/accesso?errore=accesso");
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) redirect("/area/accesso?errore=accesso");
  redirect("/area");
}

export async function logout() {
  const db = await serverClient(true);
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) throw new Error("Disconnessione non riuscita. Riprova.");
  redirect("/area/accesso");
}
