"use server";
import { requireUser } from "@/lib/auth/server";
import { clinicMode, sendClinicCode } from "@/lib/auth/clinic";
import { mail, mailSettings } from "@/lib/auth/mail";
import { revalidatePath } from "next/cache";

export async function administer(
  studio: string,
  operation: string,
  id: string,
  email?: string,
  role?: string,
) {
  const { db } = await requireUser();
  if (
    !/^[a-f0-9-]{36}$/.test(studio) ||
    ![
      "invite",
      "renew",
      "cancel",
      "grant",
      "demote",
      "suspend",
      "reactivate",
    ].includes(operation)
  )
    return "Richiesta non valida.";
  if (operation === "invite" && (await clinicMode())) {
    if (role !== "therapist" && role !== "secretary") return "Seleziona un ruolo.";
    if (!/^[a-z0-9._+-]+@example\.test$/i.test(email?.trim() ?? ""))
      return "Per la prova locale usa un indirizzo @example.test.";
  } else if (operation === "invite" && !mailSettings(email?.trim() || ""))
    return "Posta non configurata o destinatario non autorizzato per le prove.";
  const body =
    operation === "invite"
      ? { email: email?.trim(), role }
      : ["renew", "cancel"].includes(operation)
        ? { invite: id }
        : { member: id };
  const { data, error } = await db.rpc("access_console", {
    studio,
    operation,
    body,
  });
  if (error?.code === "P0060") return "Attendi 60 secondi dall’ultimo invio prima di riprovare.";
  if ((await clinicMode()) && error?.code === "23505") return "Indirizzo già associato a una scheda paziente.";
  if (error || !data)
    return "Operazione non autorizzata o dati non validi. Ricarica la pagina.";
  const errors: Record<string, string> = {
    last_admin:
      "Deve restare almeno un amministratore attivo. Nomina prima un altro amministratore.",
    member: "Indirizzo già associato allo studio. Verifica i membri.",
    pending: "Invito già presente. Usa Rigenera invito.",
    stale: "Invito non più disponibile. Ricarica la pagina.",
  };
  if (data.error) return errors[data.error] || "Operazione non disponibile.";
  if ((await clinicMode()) && data.alias) {
    const sent = await sendClinicCode(data.alias).catch(() => false);
    if (!sent) {
      const failed = await db.rpc("access_console", {
        studio, operation: "delivery_failed", body: {invite:data.id},
      });
      revalidatePath("/area", "layout");
      return failed.error || failed.data?.error
        ? "Invio non confermato. Controlla gli inviti in attesa."
        : "Invio non riuscito. Invito revocato. Riprova dopo 60 secondi.";
    }
  } else if (data.token) {
    try {
      await mail(data.email, data.token);
    } catch {
      const revoked = await db.rpc("access_console", {
        studio,
        operation: "delivery_failed",
        body: { invite: data.id },
      });
      revalidatePath("/area", "layout");
      return revoked.error || revoked.data?.error
        ? "Invio non confermato. Controlla gli inviti pendenti."
        : "Invio non riuscito. L’invito è stato annullato. Riprova dopo 60 secondi.";
    }
  }
  revalidatePath("/area", "layout");
  return "";
}
