"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { clinicMode } from "@/lib/auth/clinic";
import { fields, keys, type Field } from "./fields";

export async function saveContacts(studio:string, revision:string, form:FormData) {
  const denied = "Modifica non consentita. Verifica i tuoi permessi.";
  if (!(await clinicMode())) return denied;
  const {db,user} = await requireUser();
  const {data:member} = await db.from("practice_memberships").select("is_admin")
    .eq("practice_id",studio).eq("user_id",user.id).maybeSingle();
  if (!member?.is_admin) return denied;
  const values = {} as Record<Field,string|null>;
  for (const key of keys) {
    const raw = form.get(key);
    if (typeof raw !== "string") return "Dati incompleti. Ricarica la pagina.";
    let value = raw.trim().replaceAll("\r\n","\n");
    if (value.length > fields[key].max) return fields[key].label+" troppo lungo.";
    if (value && (key==="phone" || key==="whatsapp")) {
      value = value.replace(/[ ()-]/g,"");
      if (!/^\+[1-9]\d{6,14}$/.test(value))
        return fields[key].label+" richiede il prefisso internazionale, per esempio +39.";
    }
    if (key==="email" && value) {
      value=value.toLowerCase();
      if (!/^[a-z0-9_+-]+(\.[a-z0-9_+-]+)*@([a-z0-9-]+\.)+[a-z]{2,63}$/.test(value))
        return "Controlla l’indirizzo email.";
    }
    if (key==="website" && value) {
      if (!/^https:\/\/([a-z0-9-]+\.)+[a-z]{2,63}(\/[a-zA-Z0-9_./~-]*)?$/.test(value))
        return "Usa un indirizzo https:// con dominio in minuscolo, senza parametri.";
    }
    values[key]=value || null;
  }
  const {data,error}=await db.from("practice_contacts").update(values)
    .eq("practice_id",studio).eq("revision",revision).select("revision").maybeSingle();
  if (error) return "Salvataggio non riuscito. Controlla i recapiti e riprova.";
  if (!data) return "Recapiti modificati o accesso revocato. Ricarica la pagina prima di riprovare.";
  revalidatePath("/area/"+studio+"/contatti");
  return "";
}
