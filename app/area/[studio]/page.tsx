import Link, { Submit } from "@/app/area/feedback";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { logout } from "../actions";
import { Directory, type Card } from "./directory";
import { date, Program, Today, type Version } from "../plans/program";

export default async function Studio({
  params,
}: {
  params: Promise<{ studio: string }>;
}) {
  const { db, user } = await requireUser();
  const { studio } = await params;
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(studio)) notFound();
  const { data: membership, error } = await db
    .from("practice_memberships")
    .select("role,practices!inner(name)")
    .eq("practice_id", studio)
    .eq("user_id", user.id)
    .maybeSingle<{
      role: "therapist" | "patient";
      practices: { name: string };
    }>();
  if (error) throw new Error("Studio non disponibile");
  if (!membership) notFound();
  const therapist = membership.role === "therapist";
  const [cards, result, plans] = await Promise.all([
    therapist
    ? db
        .from("patient_cards")
        .select("id,full_name,email,archived,patient_id,expires_at")
        .eq("practice_id", studio)
        .eq("therapist_id", user.id)
        .order("full_name")
        .returns<Card[]>()
    : null,
    db
    .from("care_assignments")
    .select("practice_id", { count: "exact", head: true })
    .eq("practice_id", studio)
    .eq(therapist ? "therapist_id" : "patient_id", user.id),
    therapist
    ? null
    : db.rpc("read_plans", { studio, card: null }).then(response => response as {
        error: unknown;
        data: { id: string; current: Version | null }[];
      }),
  ]);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
  return (
    <>
      <p className="eyebrow">
        {therapist ? "Area fisioterapista" : "Area paziente"}
      </p>
      <h1>{membership.practices.name}</h1>
      {therapist && (
        <Link className="button" href={`/area/${studio}/esercizi`}>
          Libreria esercizi
        </Link>
      )}
      {plans &&
        (plans.error ? (
          <p role="alert">Impossibile caricare i piani. Ricarica la pagina. Se il problema continua, contatta lo studio.</p>
        ) : plans.data.length ? (
          <>
            <h2>Oggi · {date(today)}</h2>
            {plans.data.map((p) => (
              <article key={p.id}>
                {p.current ? <Today version={p.current} today={today} /> : (
                  <>
                    <h3>Piano sospeso</h3>
                    <p>Il programma è temporaneamente nascosto. Chiedi al fisioterapista quando riprendere.</p>
                  </>
                )}
              </article>
            ))}
            {plans.data.some((p) => p.current) && <h2>Programma completo</h2>}
            {plans.data.map((p) => p.current && (
              <Program key={p.id} version={p.current} today={today} />
            ))}
          </>
        ) : (
          <div>
            <h2>Nessun piano pubblicato</h2>
            <p>Qui troverai gli esercizi quando il fisioterapista pubblicherà il piano. Se lo aspettavi già, contatta lo studio.</p>
          </div>
        ))}
      {result.error ? (
        <p role="alert">Assegnazioni non disponibili.</p>
      ) : (
        <p>
          {therapist ? "Pazienti assegnati" : "Fisioterapisti associati"} ·{" "}
          {result.count}
        </p>
      )}
      {cards &&
        (cards.error ? (
          <p role="alert">Elenco pazienti non disponibile.</p>
        ) : (
          <Directory
            cards={cards.data}
            studio={studio}
            now={new Date().getTime()}
          />
        ))}
      <Link className="button" href="/area">
        Tutti gli studi
      </Link>
      <form action={logout}>
        <Submit className="button ghost" waiting="Uscita…">Esci</Submit>
      </form>
    </>
  );
}
