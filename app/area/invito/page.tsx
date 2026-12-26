import { serverClient } from "@/lib/auth/server";
import { Invite } from "./invite";
import { clinicMode } from "@/lib/auth/clinic";
import { redirect } from "next/navigation";

export default async function Invito() {
  if ((await clinicMode())) redirect("/area/accesso");
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  return <Invite email={user?.email} />;
}
