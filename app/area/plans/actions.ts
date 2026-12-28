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
      return db.from("clinical_assessments").insert({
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

export async function sessionAction(
  studio: string,
  target: string,
  scheduled: string,
  version_key: string,
  expected: number,
  answers: unknown = null,
) {
  const { db } = await requireUser();
  const { data, error } = await db.rpc("sessions", {
    studio,
    card: null,
    target,
    scheduled,
    version_key,
    expected,
    answers,
  });
  if (!error && answers) revalidatePath("/area/" + studio);
  return error
    ? {
        error:
          error.code === "42501"
            ? "Accesso revocato o sospeso. Interrompi la seduta e contatta lo studio."
            : error.message === "stale"
              ? "Seduta aggiornata o scaduta. Ricarica la pagina."
              : "Invio non confermato. Controlla la connessione e riprova.",
      }
    : { data };
}

export async function saveTemplate(
  studio: string,
  operation: "create" | "edit" | "from_plan" | "apply" | "archive" | "restore",
  body: Record<string, unknown>,
) {
  const { db } = await requireUser();
  if (!/^[a-f0-9-]{36}$/.test(studio)) return "Studio non valido.";
  const { error } = await db.rpc("personal_templates", {
    studio,
    operation,
    body,
  });
  if (error) {
    const messages: Record<string, string> = {
      stale:
        "Il modello o il piano è cambiato. Ricarica la pagina prima di riprovare.",
      "library changed":
        "La libreria è cambiata. Ricarica la pagina e ricontrolla le differenze.",
      "draft conflict":
        "Piano sospeso o bozza già presente. Ricarica la scheda.",
      "exercise missing":
        "Esercizio non disponibile. Ricarica la libreria e sostituiscilo o rimuovilo.",
      archived: "Modello archiviato. Ricarica la pagina.",
      "confirm changes": "Conferma gli aggiornamenti della libreria.",
      "confirm revision": "Conferma la creazione della revisione.",
    };
    return (
      messages[error.message] ||
      "Operazione non riuscita. Controlla i dati e riprova."
    );
  }
  revalidatePath("/area/" + studio, "layout");
  return "";
}
