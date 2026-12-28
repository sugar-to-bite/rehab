import { Sessions } from "../plans/sessions";
import Link, { Submit } from "@/app/area/feedback";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { logout } from "../actions";
import { clinicMode } from "@/lib/auth/clinic";
import { Directory, type Card } from "./directory";
import { ClinicDirectory, type ClinicCard } from "./clinic-directory";
import { Reception, type ReceptionData } from "./reception";
import { Assignments } from "./assignments";
import { RefreshAssignments } from "./patient-navigation";
import { StaffHome, PatientHome } from "./sintesi";
import { Dashboard } from "./dashboard";
import { date, Program, Today, type Version } from "../plans/program";

export default async function Studio({
  params,
  searchParams,
}: {
  params: Promise<{ studio: string }>;
  searchParams: Promise<{ vista?: string }>;
}) {
  const { db, user } = await requireUser();
  const { studio } = await params;
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(studio)) notFound();
  const { data: membership, error } = await db
    .from("practice_memberships")
    .select(clinicMode() ? "role,is_admin,practices!inner(name,slug)" : "role,is_admin,practices!inner(name)")
    .eq("practice_id", studio)
    .eq("user_id", user.id)
    .maybeSingle<{
      role: "therapist" | "patient" | "admin" | "secretary";
      is_admin: boolean;
      practices: { name: string; slug?: string };
    }>();
  if (error) throw new Error("Studio non disponibile");
  if (!membership) notFound();
  const identity = {name:membership.practices.name, slug:membership.practices.slug ?? "default"};
  const administration = membership.is_admin && (
    <Link className="button" href={"/area/" + studio + "/amministrazione"}>
      Amministrazione
    </Link>
  );
  const therapist = membership.role === "therapist";
  if (clinicMode() && membership.role !== "patient") {
    const admin = membership.is_admin;
    const patientsView = therapist && !admin && (await searchParams).vista === "pazienti";
    const [overview,office,directory] = await Promise.all([
      admin ? db.rpc("clinic_dashboard",{studio}) : null,
      membership.role === "secretary"
      ? db.rpc("reception", {studio,operation:"list",body:{}})
      : null,
      admin
      ? db.rpc("clinic_review", { studio, card: null })
          .then(result => ({ data: result.data as ClinicCard[] | null }))
      : patientsView
        ? db.from("patient_cards").select("id,full_name,email,archived")
            .eq("practice_id", studio).eq("therapist_id", user.id).order("full_name")
        : null,
    ]);
    const cards = directory?.data?.map(card => ({
      ...card, assigned: admin ? "assigned" in card && card.assigned === true : true,
    }));
    const metrics: [string,number][] = [];
    const receptionMetrics = (office?.data as ReceptionData | null)?.metrics;
    if (receptionMetrics && !office?.error) {
      metrics.push(["Pazienti con percorso attivo",receptionMetrics.active],
        ["Percorsi in scadenza entro 7 giorni (oggi incluso)",receptionMetrics.ending]);
    } else if (!admin && cards) {
      metrics.push(["Assegnati a te",cards.length],
        ["Schede aperte",cards.filter(c=>!c.archived).length],["Schede archiviate",cards.filter(c=>c.archived).length]);
    }
    return <StaffHome clinic={identity} studio={studio} admin={admin}
      therapist={therapist} patientsView={patientsView} office={!!office} metrics={metrics}>
      {therapist && <RefreshAssignments/>}
      {therapist && !patientsView && <Assignments studio={studio} therapist={user.id} />}
      {office && !office.error && !receptionMetrics &&
        <p role="alert">Indicatori di segreteria non disponibili. Ricarica la pagina.</p>}
      {admin && (overview?.data && !overview.error
        ? <Dashboard data={overview.data}/>
        : <p role="alert">Indicatori non disponibili. Ricarica la pagina.</p>)}
      {office && <div id="anagrafiche" tabIndex={-1}>{office.error || !office.data
        ? <p role="alert">Anagrafiche non disponibili. Ricarica la pagina.</p>
        : <Reception studio={studio} clinic={membership.practices.name}
            data={office.data as ReceptionData} now={new Date().getTime()} />}</div>}
      {directory && <div id="pazienti" tabIndex={-1}>{cards
        ? <ClinicDirectory studio={studio} cards={cards} admin={admin} therapist={therapist} />
        : <p role="alert">Elenco pazienti non disponibile. Ricarica la pagina.</p>}</div>}
    </StaffHome>;
  }
  if (membership.role === "admin")
    return (
      <>
        <h1>{membership.practices.name}</h1>
        {administration}
        {!clinicMode() && <Link href="/area">Tutti gli studi</Link>}
        <form action={logout}>
          <Submit className="button ghost" waiting="Uscita…">
            Esci
          </Submit>
        </form>
      </>
    );
  const today = new Date().toLocaleDateString("sv-SE", {timeZone:"Europe/Rome"});
  if (clinicMode() && membership.role==="patient") {
    const view=(await searchParams).vista;
    const [profile,plans,records,journey]=await Promise.all([
      db.rpc("patient_profile",{studio}),
      view==="profilo" || view==="progressi" ? {data:null,error:null} : db.rpc("read_plans",{studio,card:null}),
      ["profilo","percorso","calendario"].includes(view ?? "")
        ? {data:null,error:null} : db.rpc("sessions",{studio,card:null}),
      view==="progressi" || view==="percorso" ? db.rpc("patient_journey",{studio}) : null,
    ]);
    return <PatientHome clinic={identity} studio={studio} today={today} profile={profile.data}
      user={user.id} plans={plans} records={records} journey={journey?.data ?? null} view={view}/>;
  }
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
      : db.rpc("read_plans", { studio, card: null }).then(
          (response) =>
            response as {
              error: unknown;
              data: { id: string; current: Version | null }[];
            },
        ),
  ]);
  const records = therapist
    ? null
    : await db.rpc("sessions", { studio, card: null });
  return (
    <>
      <p className="eyebrow">
        {therapist ? "Area fisioterapista" : "Area paziente"}
      </p>
      <h1>{membership.practices.name}</h1>
      {administration}
      {therapist && (
        <>
          <Link className="button" href={`/area/${studio}/modelli`}>
            Modelli personali
          </Link>
          <Link className="button" href={`/area/${studio}/esercizi`}>
            Libreria esercizi
          </Link>
        </>
      )}
      {plans &&
        (plans.error ? (
          <p role="alert">
            Impossibile caricare i piani. Ricarica la pagina. Se il problema
            continua, contatta lo studio.
          </p>
        ) : plans.data.length ? (
          <>
            <h2>Oggi · {date(today)}</h2>
            {plans.data.map((p) => (
              <article key={p.id}>
                {p.current ? (
                  <Today version={p.current} today={today} />
                ) : (
                  <>
                    <h3>Piano sospeso</h3>
                    <p>
                      Il programma è temporaneamente nascosto. Contatta lo
                      studio per sapere quando riprendere.
                    </p>
                  </>
                )}
              </article>
            ))}
            {records && !records.error && (
              <Sessions
                studio={studio}
                user={user.id}
                initial={records.data}
                today={today}
              />
            )}
            {plans.data.some((p) => p.current) && <h2>Programma completo</h2>}
            {plans.data.map(
              (p) =>
                p.current && (
                  <Program key={p.id} version={p.current} today={today} />
                ),
            )}
          </>
        ) : (
          <div>
            <h2>Nessun piano pubblicato</h2>
            <p>
              Qui troverai gli esercizi quando il fisioterapista pubblicherà il
              piano. Se lo aspettavi già o non lo vedi più, contatta lo studio.
            </p>
          </div>
        ))}
      {records &&
        (!plans?.data?.length || records.error) &&
        (records.error ? (
          <p role="alert">Sedute non disponibili. Ricarica la pagina.</p>
        ) : (
          <Sessions
            studio={studio}
            user={user.id}
            initial={records.data}
            today={today}
          />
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
            legacyInvites={!clinicMode()}
            cards={cards.data}
            studio={studio}
            now={new Date().getTime()}
          />
        ))}
      {!clinicMode() && <Link className="button" href="/area">
        Tutti gli studi
      </Link>}
      <form action={logout}>
        <Submit className="button ghost" waiting="Uscita…">
          Esci
        </Submit>
      </form>
    </>
  );
}
