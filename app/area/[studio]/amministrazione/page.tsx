import { requireUser } from "@/lib/auth/server";
import { clinicMode } from "@/lib/auth/clinic";
import { notFound } from "next/navigation";
import Link from "../../feedback";
import { Administration } from "./panel";
export default async function AdminPage({
  params,
}: {
  params: Promise<{ studio: string }>;
}) {
  const { studio } = await params;
  const { db, user } = await requireUser();
  const { data: practice } = await db
    .from("practices")
    .select("name")
    .eq("id", studio)
    .maybeSingle();
  if (!practice) notFound();
  const { data, error } = await db.rpc("access_console", {
    studio,
    operation: "overview",
    body: {},
  });
  if (error || !data) notFound();
  return (
    <>
      <Link href={"/area/" + studio}>← Studio</Link>
      <h1>{practice.name} · Amministrazione</h1>
      <Administration studio={studio} clinicName={practice.name} self={user.id} {...data} legacyInvites={!(await clinicMode())} />
    </>
  );
}
