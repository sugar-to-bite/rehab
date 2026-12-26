"use client";

import { useRef, useState, useTransition } from "react";
import { QRCodeSVG } from "qrcode.react";
import Link from "@/app/area/feedback";
import { Archive, Link2, UserPlus, Users, X } from "lucide-react";
import { managePatient } from "../patients";
import styles from "./directory.module.css";

export type Card = {
  id: string;
  full_name: string;
  email: string;
  archived: boolean;
  patient_id: string | null;
  expires_at: string | null;
};

function status(card: Card, now: number) {
  if (card.archived) return "Archiviato";
  if (card.patient_id) return "Collegato";
  if (!card.expires_at) return "Da invitare";
  return Date.parse(card.expires_at) > now ? "In attesa" : "Scaduto";
}

type Mode =
  | "create"
  | "edit"
  | "invite"
  | "archive"
  | "restore"
  | "revoke"
  | "terminate";
const titles = {
  create: "Nuovo paziente",
  edit: "Modifica paziente",
  invite: "Invito personale",
  archive: "Archivia paziente",
  restore: "Ripristina paziente",
  revoke: "Revoca invito",
  terminate: "Termina assegnazione",
};
const success = {
  create: "Paziente aggiunto.",
  edit: "Scheda aggiornata.",
  invite: "Invito creato.",
  archive: "Paziente archiviato.",
  restore: "Paziente ripristinato.",
  revoke: "Invito revocato.",
  terminate: "Assegnazione terminata. Lo storico è conservato.",
};

export function Directory({
  legacyInvites = true,
  cards,
  studio,
  now,
}: {
  cards: Card[];
  studio: string;
  now: number;
  legacyInvites?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Attivi");
  const [mode, setMode] = useState<Mode>("create");
  const [selected, setSelected] = useState<Card>();
  const [link, setLink] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const active = cards.filter((c) => !c.archived);
  const visible = cards.filter((c) => {
    const matches =
      filter === "Attivi" ? !c.archived : status(c, now) === filter;
    return (
      matches &&
      [c.full_name, c.email].some((s) =>
        s.toLowerCase().includes(query.trim().toLowerCase()),
      )
    );
  });

  function open(next: Mode, card?: Card) {
    setSelected(card);
    setMode(next);
    setError("");
    setNotice("");
    setLink("");
    dialog.current?.showModal();
  }
  function submit(form: FormData) {
    start(async () => {
      const result = await managePatient(
        studio,
        mode,
        selected?.id ?? null,
        form,
      );
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.token) {
        setLink(window.location.origin + "/area/invito#" + result.token);
        return;
      }
      if (mode === "create" || mode === "restore") {
        setFilter("Attivi");
        setQuery("");
      }
      dialog.current?.close();
      setNotice(success[mode]);
    });
  }

  return (
    <div className={styles.directory}>
      <div className={styles.row}>
        <h2>I miei pazienti</h2>
        <button className="button primary" onClick={() => open("create")}>
          <UserPlus size={18} />
          Nuovo paziente
        </button>
      </div>
      <div className={styles.metrics}>
        <span>
          Attivi <b>{active.length}</b>
        </span>
        <span>
          In attesa{" "}
          <b>{active.filter((c) => status(c, now) === "In attesa").length}</b>
        </span>
        <span>
          Archiviati <b>{cards.length - active.length}</b>
        </span>
      </div>
      <div className={styles.tools}>
        <label className="field">
          Cerca paziente
          <input
            type="search"
            placeholder="Nome o email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="field">
          Stato
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>Attivi</option>
            <option>Da invitare</option>
            <option>In attesa</option>
            <option>Scaduto</option>
            <option>Collegato</option>
            <option>Archiviato</option>
          </select>
        </label>
      </div>
      {notice && <p role="status">{notice}</p>}
      {!visible.length && (
        <div className="empty-state">
          <Users aria-hidden="true" />
          <strong>
            {cards.length ? "Nessun risultato" : "Nessun paziente"}
          </strong>
          {cards.length ? (
            <button
              className="button"
              onClick={() => {
                setFilter("Attivi");
                setQuery("");
              }}
            >
              Azzera filtri
            </button>
          ) : (
            <p>{legacyInvites ? "Aggiungi il primo paziente per preparare un invito." : "Aggiungi il primo paziente."}</p>
          )}
        </div>
      )}
      {visible.map((card) => (
        <article key={card.id} className={styles.card}>
          <div className={styles.row}>
            <div>
              <h3>{card.full_name}</h3>
              <p>{card.email}</p>
            </div>
            {!card.archived && (
              <button
                className="button ghost"
                onClick={() => open("edit", card)}
              >
                Modifica
              </button>
            )}
          </div>
          <div className={styles.row}>
            <span
              className={
                card.patient_id && !card.archived ? "pill green" : "pill amber"
              }
            >
              {status(card, now)}
            </span>
            {card.expires_at && (
              <small>
                Scadenza{" "}
                {new Date(card.expires_at).toLocaleString("it-IT", {
                  timeZone: "Europe/Rome",
                  dateStyle: "short",
                  timeStyle: "short",
                })}{" "}
                (Roma)
              </small>
            )}
          </div>
          <div className={styles.actions}>
            <Link
              className="button"
              href={`/area/${studio}/pazienti/${card.id}`}
            >
              Apri scheda
            </Link>
            {card.patient_id && (
              <button
                className={"button " + styles.danger}
                onClick={() => open("terminate", card)}
              >
                Termina assegnazione
              </button>
            )}
            {card.archived ? (
              <button className="button" onClick={() => open("restore", card)}>
                Ripristina
              </button>
            ) : (
              <>
                {legacyInvites && !card.patient_id && (
                  <button
                    className="button"
                    onClick={() => open("invite", card)}
                  >
                    <Link2 size={16} />
                    {card.expires_at ? "Rigenera invito" : "Crea invito"}
                  </button>
                )}
                {card.expires_at && (
                  <button
                    className="button ghost"
                    onClick={() => open("revoke", card)}
                  >
                    Revoca invito
                  </button>
                )}
                <button
                  className="button ghost"
                  onClick={() => open("archive", card)}
                >
                  <Archive size={16} />
                  Archivia
                </button>
              </>
            )}
          </div>
        </article>
      ))}
      <dialog
        ref={dialog}
        className={styles.modal}
        aria-labelledby="modal-title"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => setLink("")}
      >
        <div className={styles.row}>
          <h2 id="modal-title">{titles[mode]}</h2>
          <button
            className="button ghost"
            aria-label="Chiudi"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        {link ? (
          <div className={styles.share}>
            <p>
              Condividi con <strong>{selected?.email}</strong>. Il link è
              monouso e scade tra 72 ore. Copialo prima di chiudere.
            </p>
            <QRCodeSVG
              value={link}
              size={176}
              marginSize={4}
              title="QR dell’invito"
            />
            <label className="field">
              Link personale
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
            </label>
            <button
              className="button primary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  setNotice("Link copiato.");
                } catch {
                  setNotice("Seleziona il link e copialo manualmente.");
                }
              }}
            >
              Copia link
            </button>
            <p role="status">{notice}</p>
          </div>
        ) : (
          <form
            key={mode + selected?.id}
            onSubmit={(e) => {
              e.preventDefault();
              submit(new FormData(e.currentTarget));
            }}
          >
            {mode === "create" || mode === "edit" ? (
              <>
                <label className="field">
                  Nome e cognome
                  <input
                    required
                    name="person"
                    maxLength={100}
                    defaultValue={selected?.full_name}
                  />
                </label>
                <label className="field">
                  Email del paziente
                  <input
                    type="email"
                    required
                    name="email"
                    maxLength={254}
                    readOnly={!!selected?.patient_id}
                    defaultValue={selected?.email}
                  />
                </label>
                {selected?.expires_at && (
                  <p>La modifica invalida il link precedente.</p>
                )}
              </>
            ) : (
              <>
                <strong>
                  {selected?.full_name} · {selected?.email}
                </strong>
                {mode === "invite" && (
                  <p>
                    Genera un link e un QR validi 72 ore. Ogni link precedente
                    verrà revocato. Nessuna email sarà inviata automaticamente.
                  </p>
                )}
                {mode === "archive" && (
                  <p>
                    La scheda passa in archivio. Gli inviti vengono revocati. Un
                    eventuale collegamento già attivo resta valido. Il paziente
                    continua a vedere il piano pubblicato se non lo sospendi o
                    chiudi prima.
                  </p>
                )}
                {mode === "restore" && (
                  <p>La scheda tornerà tra i pazienti attivi.</p>
                )}
                {mode === "terminate" && (
                  <p>
                    Tu e il paziente perderete l’accesso a questa scheda. I
                    piani saranno sospesi e gli invii bloccati. Lo storico
                    resterà conservato. Non puoi annullare questa operazione
                    dalla scheda.
                  </p>
                )}
                {mode === "revoke" && (
                  <p>Il link e il QR smetteranno di funzionare.</p>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className={styles.actions}>
              <button
                type="button"
                className="button ghost"
                disabled={busy}
                onClick={() => dialog.current?.close()}
              >
                Annulla
              </button>
              <button
                disabled={busy}
                aria-busy={busy}
                className={
                  mode === "archive" ||
                  mode === "revoke" ||
                  mode === "terminate"
                    ? "button " + styles.danger
                    : "button primary"
                }
              >
                {busy ? (
                  <span role="status" className="working">
                    {mode === "invite" ? "Generazione…" : "Salvataggio…"}
                  </span>
                ) : mode === "create" ? (
                  "Aggiungi paziente"
                ) : mode === "edit" ? (
                  "Salva modifiche"
                ) : mode === "invite" ? (
                  "Genera link e QR"
                ) : (
                  titles[mode]
                )}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
