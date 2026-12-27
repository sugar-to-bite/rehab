"use client";

import { useState } from "react";
import { Users, Stethoscope, Activity, CircleCheck } from "lucide-react";
import s from "./dashboard.module.css";

type Period = {first_day:string; last_day:string; opened:number; finished:number};
export type Overview = {
  today:string; patients:number; archived:number; therapists:number;
  active:number; paused:number; closed:number;
  weeks:Period[]; months:Period[];
  sessions:{scheduled:number; reported:number; complete:number};
};

function day(iso:string) {
  return iso.split("-").reverse().join("/");
}
const month = new Intl.DateTimeFormat("it-IT",{month:"short",timeZone:"UTC"});

function Trend({data}:{data:Overview}) {
  const [range,choose]=useState<"weeks"|"months">("weeks");
  const periods=data[range];
  const max=Math.max(0,...periods.flatMap(p=>[p.opened,p.finished]));
  return <article className={s.card} aria-label="Andamento dei programmi">
    <div className={s.row}>
      <h2>Programmi nel tempo</h2>
      <select aria-label="Periodo del grafico" value={range}
        onChange={e=>choose(e.target.value==="months"?"months":"weeks")}>
        <option value="weeks">Ultimi 28 giorni</option>
        <option value="months">Ultimi 6 mesi</option>
      </select>
    </div>
    <div className={s.row}>
      <span className={s.note}>Dal {day(periods[0].first_day)} al {day(data.today)}</span>
      <span className={s.badge}>Calcolato · dati fittizi</span>
    </div>
    <div className={s.legend}>
      <span>Prime pubblicazioni</span><span>Chiusure</span>
    </div>
    {max===0 ? <p role="status">Nessun programma pubblicato o chiuso nel periodo.</p> :
      <div className={s.plot} aria-hidden="true">
        {periods.map(p=><div key={p.first_day} className={s.group}>
          <div className={s.bars}>
            {[p.opened,p.finished].map((n,i)=><div key={i} style={{height:(n/max*100)+"%"}}>
              <b>{n}</b>
            </div>)}
          </div>
          <span>{range==="weeks"?day(p.first_day).slice(0,5):month.format(new Date(p.first_day))}</span>
        </div>)}
      </div>}
    <details>
      <summary>Dettaglio e criteri di conteggio</summary>
      <p className={s.note}>Ogni programma conta una volta alla prima pubblicazione e una alla chiusura. Le revisioni non aggiungono programmi. Date di Roma.</p>
      <table>
        <thead><tr><th>Periodo</th><th>Prime pubblicazioni</th><th>Chiusure</th></tr></thead>
        <tbody>{periods.map(p=><tr key={p.first_day}>
          <th scope="row">{day(p.first_day)} – {day(p.last_day)}</th>
          <td>{p.opened}</td><td>{p.finished}</td>
        </tr>)}</tbody>
      </table>
    </details>
  </article>;
}

const months = ["Settembre", "Ottobre", "Novembre"];
const previews = [
  {title:"Fidelizzazione", description:"Pazienti che proseguono il percorso iniziato il mese precedente.",
    labels:months, values:[14,18,16]},
  {title:"Ritorno", description:"Pazienti tornati in clinica dopo la fine di un percorso.",
    labels:months, values:[5,8,7]},
  {title:"Riattivazione", description:"Pazienti riattivati dalla segreteria per un nuovo percorso.",
    labels:months, values:[4,5,6]},
  {title:"Confronto tra fisioterapisti", description:"Pazienti riattivati per professionista assegnato.",
    labels:["Fisioterapista A","Fisioterapista B"], values:[9,6]},
  {title:"Confronto tra protocolli", description:"Pazienti riattivati per protocollo del nuovo percorso.",
    labels:["Ginocchio","Spalla","Caviglia"], values:[7,5,3]},
];

function RetentionPreviews() {
  return <section className={s.previews} aria-label="Anteprime sulla continuità dei percorsi">
    <h2>Continuità dei percorsi</h2>
    <p className={s.note}>Esempio illustrativo indipendente dai conteggi della clinica.</p>
    <div className={s.charts}>
      {previews.map(({title,description,labels,values}) =>
        <article key={title} aria-label={title} className={s.card}>
          <span className={s.badge}>Anteprima · dati fittizi</span>
          <h3>{title}</h3>
          <p className={s.note}>{description}</p>
          <dl>
            {labels.map((label,i)=><div key={label}>
              <dt>{label}</dt>
              <dd><span aria-hidden="true" style={{width:values[i]*5+"%"}}/>{values[i]}</dd>
            </div>)}
          </dl>
          <small className={s.note}>Set–nov 2026 · Scala 0–20 pazienti</small>
        </article>
      )}
    </div>
  </section>;
}

export function Dashboard({data}:{data:Overview}) {
  const {scheduled,reported,complete}=data.sessions;
  const counts=[
    {label:"Pazienti",value:data.patients,hint:"Schede archiviate · "+data.archived,Icon:Users},
    {label:"Fisioterapisti",value:data.therapists,hint:"Con accesso attivo",Icon:Stethoscope},
    {label:"Programmi attivi",value:data.active,hint:"In pausa · "+data.paused,Icon:Activity},
    {label:"Programmi conclusi",value:data.closed,hint:"Dalla prima attività",Icon:CircleCheck},
  ];
  return <div className={s.dashboard}>
    <dl className={s.counts} aria-label="Indicatori della clinica">
      {counts.map(({label,value,hint,Icon})=><div key={label}>
        <dt>{label}<Icon size={18} aria-hidden="true"/></dt>
        <dd>{value}</dd><dd>{hint}</dd>
      </div>)}
    </dl>
    <div className={s.panels}>
      <Trend data={data}/>
      <article className={s.card} aria-label="Sedute e feedback">
        <h2>Sedute e feedback</h2>
        <p className={s.note}>Ultimi 28 giorni · fino al {day(data.today)}</p>
        <dl className={s.sessions}>
          <div><dt>Sedute previste</dt><dd>{scheduled}</dd></div>
          <div><dt>Con feedback</dt><dd>{reported}</dd></div>
          <div><dt>Senza feedback</dt><dd>{scheduled-reported}</dd></div>
          <div><dt>Completate per intero</dt><dd>{complete}</dd></div>
        </dl>
        <p className={s.note}>{!scheduled?"Nessuna seduta nel periodo.":!reported?
          "Nessun feedback ricevuto. Le sedute senza riscontro non sono assenze confermate.":
          "Una seduta è completa se tutti gli esercizi risultano completati nell’ultimo feedback."}</p>
        <details>
          <summary>Aderenza e completamento</summary>
          <p className={s.note}>Percentuali in attesa di validazione. I conteggi seguono la data prevista, includono oggi ed escludono le sedute interrotte dal professionista.</p>
        </details>
      </article>
    </div>
    <RetentionPreviews/>
  </div>;
}
