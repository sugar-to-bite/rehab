import Link from "@/app/area/feedback";
import { requireUser } from "@/lib/auth/server";
import { notFound } from "next/navigation";
import { TemplateLibrary } from "../../plans/templates";

export default async function ModelsPage({
  params,
}: {
  params: Promise<{ studio: string }>;
}) {
  const { studio } = await params;
  const { db, user } = await requireUser();
  const { data } = await db
    .from("practice_memberships")
    .select("role")
    .eq("practice_id", studio)
    .eq("user_id", user.id)
    .maybeSingle();
  if (data?.role !== "therapist") notFound();
  const [list, catalog] = await Promise.all([
    db.from("exercises").select("*").eq("practice_id", studio).order("name"),
    db.rpc("personal_templates", { studio, operation: "list", body: {} }),
  ]);
  return (
    <>
      <Link href={"/area/" + studio}>← Studio</Link>
      <Link href={"/area/" + studio + "/esercizi"}>Libreria esercizi</Link>
      {list.error || catalog.error ? (
        <p role="alert">Modelli non disponibili. Ricarica la pagina.</p>
      ) : (
        <TemplateLibrary
          studio={studio}
          list={list.data}
          models={catalog.data.models}
        />
      )}
    </>
  );
}
