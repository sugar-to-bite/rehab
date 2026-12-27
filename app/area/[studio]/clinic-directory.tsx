"use client";

import { usePatientNavigation } from "./patient-navigation";
import Link from "../feedback";
import styles from "./directory.module.css";

export type ClinicCard = {
  id: string;
  full_name: string;
  email: string;
  archived: boolean;
  assigned: boolean;
};

export function ClinicDirectory({ studio, cards, admin, therapist }: {
  studio: string;
  cards: ClinicCard[];
  admin: boolean;
  therapist: boolean;
}) {
  const {state:{query,mine,status},update} = usePatientNavigation();
  const term = query.trim().toLowerCase();
  const visible = cards.filter(card =>
    (!mine || card.assigned) &&
    (status==="all" || card.archived===(status==="archived")) &&
    [card.full_name,card.email,card.id.slice(0,8)].some(value=>value.toLowerCase().includes(term)));
  return (
    <div className={styles.directory}>
      <h2>{admin ? "Pazienti della clinica" : "Pazienti assegnati"}</h2>
      {admin && <p>{therapist
        ? "Puoi modificare i dati clinici solo dei pazienti assegnati a te."
        : "Puoi consultare le schede senza modificarle."}</p>}
      <div className={styles.filters}>
        <label className="field">
          Cerca paziente
          <input type="search" placeholder="Nome, email o codice scheda" value={query}
            onChange={event => update({query:event.target.value})} />
        </label>
        <label className="field">
          Stato scheda
          <select value={status} onChange={event=>update({status:event.target.value})}>
            <option value="all">Tutte le schede</option>
            <option value="open">Aperte</option>
            <option value="archived">Archiviate</option>
          </select>
        </label>
        {admin && therapist && <label className="field">
          Assegnazione
          <select value={mine ? "mine" : "all"} onChange={event => update({mine:event.target.value === "mine"})}>
            <option value="all">Tutta la clinica</option>
            <option value="mine">Assegnati a me</option>
          </select>
        </label>}
      </div>
      <div className={styles.row}>
        <p role="status">{!cards.length ? "Nessuna scheda disponibile." : visible.length
          ? `Schede mostrate · ${visible.length} di ${cards.length}` : "Nessuna scheda corrisponde ai filtri."}</p>
        <button type="button" className="button" disabled={!query && !mine && status==="all"}
          onClick={()=>update({query:"",mine:false,status:"all"})}>Azzera filtri</button>
      </div>
      {visible.map(card => (
        <article className={styles.card} key={card.id}>
          <div className={styles.row}>
            <div><h3>{card.full_name}</h3><p>{card.email}</p><small>Scheda {card.id.slice(0,8)}</small></div>
            <span className="pill">{card.archived ? "Archiviata · sola lettura" :
              card.assigned ? "Assegnato a te" : "Sola lettura"}</span>
          </div>
          <Link className="button" prefetch={false} href={`/area/${studio}/pazienti/${card.id}`}
            aria-label={`Apri scheda di ${card.full_name}, ${card.id.slice(0,8)}`}>Apri scheda</Link>
        </article>
      ))}
    </div>
  );
}
