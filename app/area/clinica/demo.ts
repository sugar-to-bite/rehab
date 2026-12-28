"use server";

import { headers } from "next/headers";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

export type Profile = { id: string; name: string; role: string; email: string };
type Entry = Profile & { password: string };
const host = "127.0.0.1:3119";

async function allowed(slug: string, action: boolean) {
  if (process.env.NODE_ENV !== "development" ||
      process.env.SUPABASE_URL !== "http://127.0.0.1:58421" ||
      !/^[a-z0-9][a-z0-9-]{0,62}$/.test(slug)) return false;
  const h = await headers();
  return h.get("host") === host && (!action || h.get("origin") === "http://" + host);
}

function file(slug: string) {
  return `.s8-demo/profiles-${slug}.json`;
}

function entries(slug: string): Entry[] {
  if (existsSync(file(slug))) return JSON.parse(readFileSync(file(slug), "utf8"));
  const seed = ".s8-demo/credentials.json";
  if (!existsSync(seed)) return [];
  const passwords: Record<string,string> = JSON.parse(readFileSync(seed, "utf8"));
  return Object.keys(passwords).filter(key => key.startsWith(slug + "-")).map(key => {
    const login = key.slice(slug.length + 1);
    const role = login === "admin" ? "Amministratore" : login === "segreteria" ? "Segreteria" :
      login.startsWith("fisio") ? "Fisioterapista" : "Paziente";
    const name=login==="paziente1" ? "Alex Riva" : login==="paziente2" ? "Giulia Serra" : login[0].toUpperCase() + login.slice(1) + " Demo";
    return { id: key, name,
      role, email: login + "@example.test", password: passwords[key] };
  });
}

function summary(rows: Entry[]) {
  return rows.map(({id,name,role,email}) => ({id,name,role,email}));
}

export async function demoProfiles(slug: string) {
  if (!await allowed(slug, false)) return null;
  try { return summary(entries(slug)); } catch { return null; }
}

export async function selectProfile(slug: string, id: string) {
  if (!await allowed(slug, true)) return null;
  return entries(slug).find(row => row.id === id) ?? null;
}

export async function saveProfile(slug: string, id: string, data: FormData | null) {
  if (!await allowed(slug, true)) return null;
  const rows = entries(slug);
  const index = rows.findIndex(row => row.id === id);
  if (id && index < 0) return null;
  if (data) {
    const name = String(data.get("name") ?? "").trim();
    const role = String(data.get("role") ?? "").trim();
    const email = String(data.get("address") ?? "").trim().toLowerCase();
    const password = String(data.get("secret") || rows[index]?.password || "");
    if (!name || !role || !password || name.length > 80 || role.length > 50 ||
      password.length > 512 || !/^[^@\s]{1,100}@example\.test$/.test(email) ||
      rows.some(row => row.id !== id && row.email === email)) return null;
    rows[index < 0 ? rows.length : index] = {id:id || randomUUID(),name,role,email,password};
  } else if (index >= 0) rows.splice(index, 1);
  else return null;
  const path = file(slug);
  writeFileSync(path + ".tmp", JSON.stringify(rows), {mode:0o600});
  renameSync(path + ".tmp", path);
  return summary(rows);
}
