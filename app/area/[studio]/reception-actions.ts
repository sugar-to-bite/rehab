"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { clinicMode, sendClinicCode } from "@/lib/auth/clinic";

const errors: Record<string,string> = {
  invalid: "Verifica nome e indirizzo email. Usa un indirizzo @example.test.",
  locked: "Puoi cambiare l’email solo prima dell’attivazione e senza inviti in attesa.",
  duplicate: "Indirizzo già in uso nella clinica. Controlla l’anagrafica.",
  therapist: "Scegli un fisioterapista attivo diverso da quello attuale.",
  stale: "I dati sono cambiati. Ricarica la pagina prima di riprovare.",
  wait: "Attendi 60 secondi prima di inviare un altro codice.",
};

export async function officeAction(studio:string, operation:string,
  card:{id:string;version:string} | null, form:FormData) {
  const denied = "Operazione non disponibile. Ricarica la pagina e verifica i permessi.";
  if (!(await clinicMode()) || !["create","edit","assign","reactivate","invite","renew","cancel"].includes(operation))
    return denied;
  const {db} = await requireUser();
  const body = {
    id:card?.id, version:card?.version,
    name:String(form.get("name") ?? "").trim().replace(/\s+/g," "),
    email:String(form.get("email") ?? "").trim().toLowerCase(), therapist:form.get("therapist"),
  };
  const {data,error} = await db.rpc("reception",{studio,operation,body});
  if (error?.code === "23505") return errors.duplicate;
  if (error?.code === "23514") return errors.invalid;
  if (error || !data) return denied;
  if (operation==="reactivate" && data.error==="therapist") return "Scegli un fisioterapista attivo.";
  if (data.error) return errors[data.error] ?? denied;
  if (data.alias && !(await sendClinicCode(data.alias).catch(() => false))) {
    const failed = await db.rpc("reception",{
      studio,operation:"failed",body:{id:data.id,version:data.version},
    });
    revalidatePath("/area/"+studio,"layout");
    return failed.error || failed.data?.error
      ? "Invio non confermato. Controlla l’invito prima di riprovare."
      : "Invio non riuscito. Codice revocato. Riprova dopo 60 secondi.";
  }
  revalidatePath("/area/"+studio,"layout");
  return "";
}
