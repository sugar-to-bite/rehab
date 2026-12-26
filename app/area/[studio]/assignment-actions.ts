"use server";

import { revalidatePath } from "next/cache";
import { clinicMode } from "@/lib/auth/clinic";
import { requireUser } from "@/lib/auth/server";

export async function acknowledgeAssignment(studio:string,card:string,receipt:string) {
  const unavailable = "Avviso non più disponibile. Ricarica la scheda.";
  if (!(await clinicMode()) || !/^[0-9]+$/.test(receipt) || ![studio,card].every(id => /^[0-9a-f-]{36}$/.test(id)))
    return unavailable;
  const {db} = await requireUser();
  const {error} = await db.rpc("assignment_notices",{studio,target:card,receipt});
  if (error) return unavailable;
  revalidatePath("/area/"+studio,"layout");
  return "";
}
