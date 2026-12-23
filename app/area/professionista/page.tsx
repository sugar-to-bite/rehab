import { serverClient } from "@/lib/auth/server";
import { Invite } from "../invito/invite";
export default async function ProfessionalInvite() {
  const db = await serverClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  return <Invite email={user?.email} staff />;
}
