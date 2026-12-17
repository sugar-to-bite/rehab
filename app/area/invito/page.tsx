import { serverClient } from "@/lib/auth/server";
import { Invite } from "./invite";

export default async function Invito() {
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  return <Invite email={user?.email} />;
}
