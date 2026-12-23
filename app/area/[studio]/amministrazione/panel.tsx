"use client";
import { useState } from "react";
import { Modal } from "../../plans/library";
import { administer } from "./actions";
import s from "../../plans/plans.module.css";
type Member = {
  id: string;
  email: string;
  role: "therapist" | "patient" | "admin";
  admin: boolean;
  suspended: boolean;
  pending: number;
};
type Invite = { id: string; email: string; expires: string };
type Event = {
  id: number;
  actor: string;
  recipient: string;
  action: string;
  at: string;
  outcome: string;
};
const roles = {
  therapist: "Fisioterapista",
  patient: "Paziente",
  admin: "Solo amministrazione",
};
const names: Record<string, string> = {
  bootstrap: "Primo amministratore",
  grant: "Nomina amministratore",
  demote: "Rimuovi privilegi",
  suspend: "Sospendi accesso",
  reactivate: "Riattiva accesso",
  invite: "Invita fisioterapista",
  renew: "Rigenera invito",
  cancel: "Revoca invito",
  accept: "Accettazione invito",
  terminate: "Termina assegnazione",
  delivery_failed: "Errore di consegna",
};
const descriptions: Record<string, string> = {
  grant:
    "Potrà gestire membri, inviti e privilegi in questo studio. Le assegnazioni cliniche restano invariate.",
  demote:
    "L’account perderà i permessi amministrativi. Gli inviti professionali pendenti emessi da questo account saranno revocati.",
  suspend:
    "Blocca l’accesso a questo studio e sospende i piani pubblicati in corso. Gli inviti pendenti emessi dall’account saranno revocati. Lo storico viene conservato.",
  reactivate:
    "Ripristina l’accesso a questo studio. I piani sospesi richiedono una ripresa esplicita da parte del fisioterapista.",
  renew:
    "Attendi 60 secondi dall’invio. Il link precedente non sarà più valido. Il nuovo invito scade dopo 48 ore.",
  cancel: "Il link non potrà più essere utilizzato.",
};
const time = (at: string) =>
  new Date(at).toLocaleString("it-IT", { timeZone: "Europe/Rome" });
const day = (at: string) =>
  new Date(at).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
export function Administration({
  studio,
  self,
  members,
  invites,
  events,
}: {
  studio: string;
  self: string;
  members: Member[];
  invites: Invite[];
  events: Event[];
}) {
  const [filter, select] = useState("");
  const [date, setDate] = useState("");
  const [notice, tell] = useState("");
  const visible = events.filter(
    (e) => (!date || day(e.at) === date) && (!filter || e.action === filter),
  );
  function command(op: string, item: Member | Invite) {
    return (
      <Modal
        label={names[op]}
        title={names[op]}
        accept={names[op]}
        destructive={["suspend", "cancel", "demote"].includes(op)}
        onSave={async () => {
          const msg = await administer(studio, op, item.id);
          if (!msg)
            tell(
              op === "renew"
                ? "Nuovo invito inviato a " + item.email
                : "Operazione completata · " + item.email,
            );
          return msg;
        }}
      >
        <strong>{item.email}</strong>
        <p>{descriptions[op]}</p>
      </Modal>
    );
  }
  return (
    <article className={s.stack}>
      <div className={s.row}>
        <h2>Membri · {members.length}</h2>
        <Modal
          label="Invita fisioterapista"
          title="Invita fisioterapista"
          primary
          accept="Invia invito"
          onSave={async (data) => {
            const email = String(data.get("email"));
            const msg = await administer(studio, "invite", "", email);
            if (!msg) tell("Invito inviato a " + email);
            return msg;
          }}
        >
          <label>
            Email professionale
            <input name="email" type="email" maxLength={254} required />
          </label>
          <p>
            Il link è personale, monouso e valido 48 ore. In questo ambiente usa
            solo destinatari di prova autorizzati.
          </p>
        </Modal>
      </div>
      {notice && <p role="status">{notice}{notice.includes("inviato a") && " · Servizio di posta contattato. Ricezione da verificare."}</p>}
      {members.map((m) => (
        <div key={m.id} className={s.box}>
          <div className={s.row}>
            <h3>
              {m.email}
              {m.id === self ? " · Tu" : ""}
            </h3>
            <span className={"pill " + (m.suspended ? "amber" : "green")}>
              {m.suspended ? "Sospeso" : "Attivo"}
            </span>
          </div>
          <p>
            {roles[m.role]}
            {m.admin && m.role !== "admin" ? " · Amministratore" : ""}
          </p>
          {m.pending > 0 && (
            <p>
              Percorsi sospesi da verificare · {m.pending}. Concorda la gestione
              con il professionista. Nessun trasferimento automatico.
            </p>
          )}
          <div className={s.row}>
            {!m.suspended &&
              m.role === "therapist" &&
              command(m.admin ? "demote" : "grant", m)}
            {command(m.suspended ? "reactivate" : "suspend", m)}
          </div>
        </div>
      ))}
      <h2>Inviti professionali</h2>
      {!invites.length && <p>Nessun invito in attesa.</p>}
      {invites.map((i) => (
        <div className={s.box} key={i.id}>
          <strong>{i.email}</strong>
          <p>Scadenza · {time(i.expires)} (Roma)</p>
          <div className={s.row}>
            {command("renew", i)}
            {command("cancel", i)}
          </div>
        </div>
      ))}
      <h2>Registro amministrativo</h2>
      <div className={s.grid + " " + s.filters}>
        <label>
          Data (Roma)
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Operazione
          <select value={filter} onChange={(e) => select(e.target.value)}>
            <option value="">Tutte</option>
            {Object.entries(names).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!visible.length && <p>Nessuna operazione con questi filtri.</p>}
      {visible.map((e) => (
        <div className={s.box} key={e.id}>
          <strong>
            {names[e.action]} ·{" "}
            {e.outcome === "ok" ? "Completata" : "Non riuscita"}
          </strong>
          <p>
            {time(e.at)} · {e.actor} → {e.recipient}
          </p>
        </div>
      ))}
    </article>
  );
}
