import { serverClient } from "@/lib/auth/server";
import Link from "../feedback";
import { Acknowledge } from "./acknowledge";
import s from "./directory.module.css";

type Notice = {
  card: string;
  name: string;
  receipt: string;
  at: string;
  review: boolean;
};

export async function Assignments({ studio, card }: { studio: string; card?: string }) {
  const db = await serverClient();
  const { data, error } = await db.rpc("assignment_notices", { studio, target: card ?? null });
  if (error) return <p role="alert">Avvisi di assegnazione non disponibili. Ricarica la pagina.</p>;
  const notices = data as Notice[];
  if (!notices.length) return null;
  return (
    <aside aria-label="Nuove assegnazioni" className={s.directory}>
      {!card && <h2>Nuove assegnazioni · {notices.length}</h2>}
      {notices.map(notice => (
        <div className={s.notice} key={notice.receipt}>
          <div className={s.row}>
            <strong>{card ? (notice.review ? "Paziente riassegnato a te" : "Nuova assegnazione") : notice.name}</strong>
            <time dateTime={notice.at}>{new Date(notice.at).toLocaleDateString("it-IT", {timeZone:"Europe/Rome"})}</time>
          </div>
          {notice.review
            ? <p>Rivedi lo storico e l’eventuale piano. Il cambio di fisioterapista non modifica il piano né riavvia le sedute sospese.</p>
            : <p>Consulta la scheda per preparare la prima valutazione.</p>}
          {card
            ? <Acknowledge studio={studio} card={card} receipt={notice.receipt} />
            : <Link className="button" href={`/area/${studio}/pazienti/${notice.card}`}
                aria-label={`Consulta assegnazione di ${notice.name}`}>
                {notice.review ? "Rivedi scheda" : "Consulta scheda"}
              </Link>}
        </div>
      ))}
    </aside>
  );
}
