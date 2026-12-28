import { date, Program, type Version } from "../plans/program";
import s from "./patient-journey.module.css";

export type Publication = {
  id:string;
  version:number;
  published:string;
  author:string;
  objective:string;
  phase:string;
  state:"open"|"paused"|"closed";
  reports:{day:string;after:string|null;effort:string[]}[];
};

type HistoryProps = {publications:Publication[]|null; archived:boolean};

function Unavailable() {
  return <p role="alert">Storico non disponibile. Ricarica la pagina.</p>;
}

export function Progress({publications,archived}:HistoryProps) {
  if (!publications) return <Unavailable/>;
  const reports=publications.flatMap(p=>p.reports.map(r=>({...r,publication:p})))
    .sort((a,b)=>b.day.localeCompare(a.day));
  const entries=reports.map(({day,after,effort,publication:p})=>
    <li key={p.id+day}>
      <strong>{date(day)}</strong>
      <span>{p.objective} · v{p.version}</span>
      <span>Dolore dopo la seduta · {after!=null ? after+"/10" : "Non indicato"}</span>
      <span>Difficoltà per esercizio · {effort.length ? effort.map(value=>value+"/5").join(", ") : "Non indicata"}</span>
    </li>);
  return <div className={s.stack}>
    <article className={s.panel}>
      <h2>Feedback inviati · {reports.length}</h2>
      {!publications.length ? <p>Non hai ancora un piano pubblicato. Qui troverai le tue risposte dopo la prima seduta.</p>
        : !reports.length ? <p>Non ci sono feedback inviati. Senza risposte non è possibile mostrare l’andamento.</p>
        : <>
          <p>Per ogni seduta conta l’ultima risposta inviata. I valori mancanti non valgono zero.</p>
          <ol className={s.list}>{entries.slice(0,3)}</ol>
          {entries.length>3 && <details>
            <summary>Feedback precedenti · {entries.length-3}</summary>
            <ol className={s.list} start={4}>{entries.slice(3)}</ol>
          </details>}
        </>}
    </article>
    {!archived && publications.length>0 && <details className={s.panel}>
      <summary>Indicatori di esempio <span className={s.badge}>Anteprima · dati fittizi</span></summary>
      <p>Questi esempi non descrivono il tuo percorso. I criteri sono ancora da validare.</p>
      <ul className={s.list}>
        <li>Aderenza · 4 sedute su 5</li>
        <li>Confronto tra valutazioni · da 6 a 8 punti su 10</li>
        <li>Traguardo · prima settimana completata</li>
      </ul>
    </details>}
  </div>;
}

export function Journey({publications,archived,current,paused,failed,today}:HistoryProps & {
  current:Version|null; paused:boolean; failed:boolean; today:string;
}) {
  return <div className={s.stack}>
    {archived ? <div><h2>Percorso concluso</h2><p>Puoi consultare lo storico delle pubblicazioni e i tuoi progressi.</p></div>
      : failed ? <p role="alert">Piano non disponibile. Ricarica la pagina.</p>
      : paused ? <div><h2>Piano sospeso</h2><p>Contatta la clinica per sapere quando riprendere.</p></div>
      : current ? <Program version={current} today={today} showCalendar={false}/>
      : <div><h2>Nessun piano pubblicato attivo</h2><p>Il piano sarà disponibile quando il fisioterapista lo pubblicherà.</p></div>}
    {!publications ? <Unavailable/> : publications.length>0 && <article className={s.panel}>
      <h2>Storico delle pubblicazioni</h2>
      <ol className={s.list}>
        {publications.map(p=><li key={p.id}>
          <strong>{p.objective} · v{p.version}</strong>
          <span>{new Date(p.published).toLocaleDateString("it-IT",{timeZone:"Europe/Rome"})} · {p.author}</span>
          {p.phase && <span>Fase · {p.phase}</span>}
          {p.state==="closed" && <span>Piano concluso</span>}
        </li>)}
      </ol>
    </article>}
  </div>;
}
