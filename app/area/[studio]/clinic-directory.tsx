"use client";

import { useState } from "react";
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
  const [query, setQuery] = useState("");
  const [mine, setMine] = useState(false);
  const term = query.trim().toLowerCase();
  const visible = cards.filter(card =>
    (!mine || card.assigned) &&
    (card.full_name+" "+card.email).toLowerCase().includes(term));
  return (
    <div className={styles.directory}>
      <h2>{admin ? "Pazienti della clinica" : "Pazienti assegnati"}</h2>
      {admin && <p>{therapist
        ? "Puoi modificare i dati clinici solo dei pazienti assegnati a te."
        : "Puoi consultare le schede senza modificarle."}</p>}
      <div className={styles.tools}>
        <label className="field">
          Cerca paziente
          <input type="search" placeholder="Nome o email" value={query}
            onChange={event => setQuery(event.target.value)} />
        </label>
        {admin && therapist && <label className="field">
          Assegnazione
          <select value={mine ? "mine" : "all"} onChange={event => setMine(event.target.value === "mine")}>
            <option value="all">Tutta la clinica</option>
            <option value="mine">Assegnati a me</option>
          </select>
        </label>}
      </div>
      {!visible.length && <p role="status">{cards.length ? "Nessun risultato. Modifica la ricerca." : "Nessuna scheda disponibile."}</p>}
      {visible.map(card => (
        <article className={styles.card} key={card.id}>
          <div className={styles.row}>
            <div><h3>{card.full_name}</h3><p>{card.email}</p></div>
            <span className="pill">{card.archived ? "Archiviata · sola lettura" :
              card.assigned ? "Assegnato a te" : "Sola lettura"}</span>
          </div>
          <Link className="button" href={`/area/${studio}/pazienti/${card.id}`}
            aria-label={`Apri scheda di ${card.full_name}`}>Apri scheda</Link>
        </article>
      ))}
    </div>
  );
}
