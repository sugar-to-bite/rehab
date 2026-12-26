import Link, { Submit } from "@/app/area/feedback";
import { requireUser } from "@/lib/auth/server";
import { logout } from "./actions";
import { clinicMode } from "@/lib/auth/clinic";
import { redirect } from "next/navigation";

export default async function Area() {
  const { db, user } = await requireUser();
  const { data, error } = await db
    .from("practice_memberships")
    .select("practice_id,role,is_admin,practices!inner(name)")
    .eq("user_id", user.id)
    .order("practice_id")
    .returns<
      {
        practice_id: string;
        role: string;
        is_admin: boolean;
        practices: { name: string };
      }[]
    >();
  if ((await clinicMode())) {
    if (data?.length === 1) redirect("/area/" + data[0].practice_id);
    redirect("/area/accesso");
  }
  return (
    <>
      <h1>I tuoi studi</h1>
      <p>{user.email}</p>
      {error ? (
        <p role="alert">Impossibile caricare gli studi. Riprova.</p>
      ) : data.length ? (
        data.map((row) => (
          <Link
            key={row.practice_id}
            className="button"
            href={`/area/${row.practice_id}`}
          >
            {row.practices.name} ·{" "}
            {row.role === "therapist"
              ? row.is_admin
                ? "Fisioterapista e amministratore"
                : "Fisioterapista"
              : row.role === "admin"
                ? "Amministratore"
                : "Paziente"}
          </Link>
        ))
      ) : (
        <p>
          Nessuno studio associato. Chiedi allo studio di attivare il tuo
          accesso.
        </p>
      )}
      <form action={logout}>
        <Submit className="button ghost" waiting="Uscita…">
          Esci
        </Submit>
      </form>
    </>
  );
}
