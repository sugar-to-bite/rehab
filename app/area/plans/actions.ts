"use server";
import { requireUser } from "@/lib/auth/server";
import { revalidatePath } from "next/cache";
import type { Draft } from "./program";
export async function save(
  studio: string,
  change:
    | { kind: "exercise"; id?: string; data: FormData }
    | { kind: "assessment"; card: string; data: FormData }
    | {
        kind: "plan";
        card: string;
        expected: string | null;
        operation: string;
        body: Draft | null;
        approved: boolean;
      },
) {
  const { db } = await requireUser();
  if (!/^[a-f0-9-]{36}$/.test(studio)) return "Studio non valido";
  async function write() {
    if (change.kind === "plan") {
      const { card, expected, operation, body, approved } = change;
      return db.rpc("write_plan", {
        studio,
        card,
        expected,
        operation,
        body,
        approved,
      });
    }
    const get = (key: string) => String(change.data.get(key) ?? "").trim();
    if (change.kind === "assessment")
      return db
        .from("clinical_assessments")
        .insert({
          card_id: change.card,
          summary: get("summary"),
          notes: get("notes"),
        });
    const fields = Object.fromEntries(
      [
        "name",
        "region",
        "description",
        "instructions",
        "video",
        "equipment",
        "variants",
      ].map((k) => [k, get(k)]),
    );
    const table = db.from("exercises");
    return (
      change.id
        ? table.update(fields).eq("practice_id", studio).eq("id", change.id)
        : table.insert({ ...fields, practice_id: studio })
    )
      .select("id")
      .single();
  }
  const { error } = await write();
  if (error)
    return error.message === "stale"
      ? "Piano modificato altrove. Ricarica la pagina."
      : "Salvataggio non riuscito. Controlla dati e autorizzazioni.";
  revalidatePath("/area/" + studio, "layout");
  return "";
}
