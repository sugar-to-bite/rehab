"use server";

import { redirect } from "next/navigation";
import { serverClient } from "@/lib/auth/server";
import { accountFor, clinicMode, onlineDemo } from "@/lib/auth/clinic";

export async function login(form: FormData) {
  if ((await clinicMode())) redirect("/area/accesso");
  const db = await serverClient(true);
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) redirect("/area/accesso?errore=accesso");
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) redirect("/area/accesso?errore=accesso");
  redirect("/area");
}

export async function clinicLogin(slug: string, form: FormData) {
  const account = await accountFor(slug, form);
  const failed = "/area/clinica/" + slug + "?errore=1";
  if (!account) redirect(failed);
  const db = await serverClient(true);
  const {data,error} = await db.auth.signInWithPassword({
    email: account.alias, password: String(form.get("password") ?? ""),
  });
  if (error) redirect(failed);
  const {data: member} = await db.from("practice_memberships").select("practice_id")
    .eq("practice_id",account.practice_id).eq("user_id",data.user.id).maybeSingle();
  if (!member || data.user.id !== account.user_id) {
    await db.auth.signOut({scope:"local"});
    redirect(failed);
  }
  redirect("/area/"+account.practice_id);
}

export async function logout() {
  const db = await serverClient(true);
  let destination = "/area/accesso";
  if (await onlineDemo()) destination = "/area/demo";
  else if (await clinicMode()) {
    const {data} = await db.from("practices").select("slug").maybeSingle();
    if (data) destination = "/area/clinica/" + data.slug;
  }
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) throw new Error("Disconnessione non riuscita. Riprova.");
  redirect(destination);
}
