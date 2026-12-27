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

type Props = {studio:string} & ({card:string; therapist?:never} | {therapist:string; card?:never});

export async function Assignments({ studio, card, therapist }: Props) {
  const db = await serverClient();
  const [{ data, error }, pending] = await Promise.all([
    db.rpc("assignment_notices", { studio, target: card ?? null }),
    therapist ? db.from("patient_cards").select("id,full_name,clinical_assessments()")
      .eq("practice_id",studio).eq("therapist_id",therapist).eq("archived",false)
      .is("clinical_assessments",null).order("full_name") : null,
  ]);
  if (error) return <p role="alert">Avvisi di assegnazione non disponibili. Ricarica la pagina.</p>;
  const notices = data as Notice[];
  if (therapist) {
    const assigned = new Set(notices.map(n=>n.card));
    const assessments = pending?.data?.filter(p=>!assigned.has(p.id));
    return <>
      <aside className={s.directory} aria-label="Attività da svolgere">
        <h2>Assegnazioni da leggere · {notices.length}</h2>
        {!notices.length && <p>Hai letto tutti gli avvisi di assegnazione.</p>}
        {[true,false].map(review=>{
          const group = notices.filter(n=>n.review===review);
          if (!group.length) return null;
          return <section key={String(review)} className={s.tasks}>
            <h3>{review ? "Riassegnazioni da rivedere" : "Nuove assegnazioni"}</h3>
            <p>{review ? "Rivedi lo storico e l’eventuale piano. Le sedute sospese restano in pausa." :
              "Consulta la scheda prima della valutazione."}</p>
            {group.map(n=><div className={s.row} key={n.receipt}>
              <div><strong>{n.name}</strong> · {n.card.slice(0,8)}
                <time dateTime={n.at}>{new Date(n.at).toLocaleDateString("it-IT",{timeZone:"Europe/Rome"})}</time>
              </div>
              <Link className="button" href={`/area/${studio}/pazienti/${n.card}`}
                aria-label={`Consulta assegnazione di ${n.name}`}>{review?"Rivedi scheda":"Consulta scheda"}</Link>
            </div>)}
          </section>;
        })}
        <section className={s.tasks}>
          <h2>Prime valutazioni{assessments && ` · ${assessments.length}`}</h2>
          {!assessments ? <p role="alert">Valutazioni non disponibili. Ricarica la pagina.</p>
            : <p>{assessments.length ? "Schede aperte senza valutazione registrata. Le assegnazioni da leggere sono elencate sopra." :
              "Nessun’altra scheda in attesa di valutazione."}</p>}
          {assessments?.map(p=><div className={s.row} key={p.id}>
            <div><strong>{p.full_name}</strong> · {p.id.slice(0,8)}</div>
            <Link className="button" href={`/area/${studio}/pazienti/${p.id}`}
              aria-label={`Consulta scheda di ${p.full_name}`}>Consulta scheda</Link>
          </div>)}
        </section>
      </aside>
      <aside className={s.directory} aria-label="Segnalazioni cliniche">
        <div className={s.row}><h2>Segnalazioni cliniche</h2>
          <strong className={s.preview}>Anteprima · dati fittizi</strong></div>
        <p>Esempi senza collegamento ai pazienti. Criteri e priorità sono da validare.</p>
        <ul className={s.examples}>
          <li><strong>Aderenza</strong> · Più sedute senza feedback</li>
          <li><strong>Difficoltà</strong> · Esercizio interrotto dal paziente</li>
          <li><strong>Progresso</strong> · Esercizi completati con maggiore continuità</li>
        </ul>
      </aside>
    </>;
  }
  const notice = notices[0];
  if (!notice || !card) return null;
  return (
    <aside aria-label="Nuove assegnazioni" className={s.directory}>
        <div className={s.notice} key={notice.receipt}>
          <div className={s.row}>
            <strong>{notice.review ? "Paziente riassegnato a te" : "Nuova assegnazione"}</strong>
            <time dateTime={notice.at}>{new Date(notice.at).toLocaleDateString("it-IT", {timeZone:"Europe/Rome"})}</time>
          </div>
          {notice.review
            ? <p>Rivedi lo storico e l’eventuale piano. Il cambio di fisioterapista non modifica il piano né riavvia le sedute sospese.</p>
            : <p>Consulta la scheda per preparare la prima valutazione.</p>}
          <Acknowledge studio={studio} card={card} receipt={notice.receipt} />
        </div>
    </aside>
  );
}
