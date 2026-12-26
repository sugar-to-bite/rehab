import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { authConfig, demoSession } from "./config";

function localClinic() {
  return process.env.SUPABASE_URL === "http://127.0.0.1:58321" ||
    process.env.SUPABASE_URL === "http://127.0.0.1:58421";
}

// Only resolve directory entries here. Clinical queries always use the user's session.
export async function onlineDemo() {
  return demoSession(authConfig()?.url ?? "", (await cookies()).getAll());
}

export async function clinicMode() {
  return localClinic() || await onlineDemo();
}

function directory() {
  const config = authConfig();
  const key = process.env.S8_SERVICE;
  if (!localClinic() || !config || !key) notFound();
  return createClient(config.url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function clinic(slug: string) {
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(slug)) notFound();
  const { data } = await directory().from("practices").select("id,name,slug")
    .eq("slug", slug).maybeSingle<{id:string; name:string; slug:string}>();
  if (!data) notFound();
  return data;
}

export async function sendClinicCode(alias: string) {
  if (!/^[a-f0-9-]{36}@auth\.example\.test$/.test(alias)) return false;
  const { error } = await directory().auth.admin.inviteUserByEmail(alias);
  return !error;
}

export async function accountFor(slug: string, form: FormData, allowPending = false) {
  const practice = await clinic(slug);
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email)) return null;
  const { data } = await directory().from("clinic_accounts").select("alias,user_id,practice_id")
    .eq("practice_id",practice.id).eq("email",email)
    .maybeSingle<{alias:string; user_id:string | null; practice_id:string}>();
  return allowPending || data?.user_id ? data : null;
}
