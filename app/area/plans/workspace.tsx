"use client";
import {
  ApplyTemplate,
  SaveFromPlan,
  TemplateLibrary,
  type Catalog,
} from "./templates";
import { Monitor, type Session } from "./sessions";
import { useState } from "react";
import { usePatientNavigation } from "../[studio]/patient-navigation";
import { Modal, Library } from "./library";
import { Editor } from "./editor";
import { save } from "./actions";
import { MeniscusAssessment } from "../assessments/meniscus";
import { Calendar, Program, type Exercise, type Plan } from "./program";
import s from "./plans.module.css";
const events: Record<string, string> = {
  create: "Creazione",
  edit: "Modifica",
  revise: "Revisione",
  save: "Bozza salvata",
  approve: "Approvazione",
  publish: "Pubblicazione",
  pause: "Sospensione",
  resume: "Ripresa",
  close: "Chiusura",
};
export function Workspace({
  readOnly = false,
  clinic = false,
  studio,
  patient,
  list,
  plans,
  records,
  catalog,
  assessments,
  clinicianName = "Fisioterapista connesso",
  userScope,
  assessmentPreview = false,
}: {
  readOnly?: boolean;
  clinic?: boolean;
  studio: string;
  clinicianName?: string;
  userScope: string;
  assessmentPreview?: boolean;
  patient: {
    id: string;
    full_name: string;
    email: string;
    patient_id: string | null;
    archived: boolean;
  };
  list: Exercise[];
  catalog: Catalog | null;
  plans: Plan[];
  records: Session[] | null;
  assessments: {
    id: string;
    recorded_at: string;
    summary: string;
    notes: string;
  }[];
}) {
  const {state,update} = usePatientNavigation();
  const [tab, select] = useState(assessmentPreview ? "Valutazioni" : clinic && state.historyCard===patient.id ? "Storico" : "Piano");
  const current = plans.find((p) => p.state !== "closed"),
    latest = current?.versions[0],
    active = current?.versions.find((v) => v.published),
    paused = current?.state === "paused";
  const props = {
    studio,
    card: patient.id,
    recipient: patient.full_name,
    targetVersion: latest ? latest.version + Number(!!latest.published) : 1,
    linked: !!patient.patient_id,
    list,
    expected: current?.revision ?? null,
  };
  function origin(v: Plan["versions"][number]) {
    const info = catalog?.origins[v.id];
    return (
      info && (
        <p>
          Da modello · {info.name} v{info.version}
        </p>
      )
    );
  }
  function action(operation: string, label: string, text: string) {
    return (
      <Modal
        label={label}
        title={label}
        destructive={operation === "close"}
        accept={operation === "close" ? "Chiudi definitivamente" : "Conferma"}
        onSave={() =>
          save(studio, {
            kind: "plan",
            card: patient.id,
            expected: props.expected,
            operation,
            body: null,
            approved: false,
          })
        }
      >
        <p>{text}</p>
      </Modal>
    );
  }
  return (
    <article className={s.stack}>
      {readOnly && !patient.archived && <p className="pill">Sola lettura · Amministratore</p>}
      {patient.archived && <p>Scheda archiviata · sola lettura</p>}
      <div className={s.row}>
        {(assessmentPreview ? ["Valutazioni"] : [
          "Anagrafica",
          "Valutazioni",
          "Piano",
          "Esercizi",
          "Modelli",
          "Calendario",
          "Feedback",
          "Storico",
        ]).filter(t => !readOnly || (t !== "Esercizi" && t !== "Modelli")).map((t) => (
          <button
            key={t}
            className="button"
            aria-pressed={t === tab}
            onClick={() => {
              select(t);
              if (clinic) update({historyCard:t==="Storico" ? patient.id : ""});
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Anagrafica" && (
        <>
          <p>
            {patient.email} ·{" "}
            {patient.patient_id ? "Collegato" : "Da collegare"}
          </p>
          {!clinic && <p>Puoi modificare i dati dall’elenco pazienti.</p>}
        </>
      )}
      {tab === "Valutazioni" && (
        <>
          {!readOnly && <MeniscusAssessment studio={studio} card={patient.id} patientName={patient.full_name} clinicianName={clinicianName} userScope={userScope} archived={patient.archived} />}
          {!assessmentPreview && <>
          <h2>Valutazioni e note cliniche</h2>
          <p>{clinic ? "Valutazioni e note consultabili dal fisioterapista assegnato e dagli amministratori della clinica." : "Valutazioni e note private, visibili solo a te."}</p>
          {!readOnly && !patient.archived && (
            <Modal
              label="Nuova valutazione"
              title="Nuova valutazione"
              onSave={(data) =>
                save(studio, { kind: "assessment", card: patient.id, data })
              }
            >
              <label>
                Valutazione clinica
                <textarea required name="summary" maxLength={3000} />
              </label>
              <label>
                {clinic ? "Note cliniche" : "Note private"}
                <textarea name="notes" maxLength={4000} />
              </label>
            </Modal>
          )}
          {assessments.map((a) => (
            <div className={s.box} key={a.id}>
              <strong>{new Date(a.recorded_at).toLocaleString("it-IT")}</strong>
              <p>{a.summary}</p>
              <p>{a.notes}</p>
            </div>
          ))}
          </>}
        </>
      )}
      {!readOnly && tab === "Esercizi" && <Library studio={studio} list={list} />}
      {!readOnly && tab === "Modelli" &&
        (catalog ? (
          <TemplateLibrary
            studio={studio}
            list={list}
            models={catalog.models}
          />
        ) : (
          <p role="alert">Modelli non disponibili. Ricarica la pagina.</p>
        ))}
      {tab === "Piano" && (
        <>
          <div className={s.row}>
            <h2>
              {paused
                ? "Piano sospeso"
                : latest && catalog?.origins[latest.id]
                  ? "Piano da modello"
                  : "Piano manuale"}
            </h2>
            {!readOnly && !patient.archived && (
              <>
                {!paused && (
                  <Editor key={props.expected} {...props} source={latest} />
                )}
                {catalog && !paused && (!latest || latest.published) && (
                  <ApplyTemplate {...props} models={catalog.models} />
                )}
                {catalog && active && (
                  <SaveFromPlan
                    key={active.id}
                    studio={studio}
                    source={active}
                    list={list}
                  />
                )}
                {active && (
                  <>
                    {paused
                      ? action(
                          "resume",
                          "Riprendi",
                          "Rendi nuovamente visibile la versione pubblicata?",
                        )
                      : action(
                          "pause",
                          "Sospendi",
                          "Nascondi temporaneamente il programma al paziente?",
                        )}
                    {action(
                      "close",
                      "Chiudi piano",
                      "Il piano e le eventuali bozze resteranno solo nello storico. La chiusura è definitiva.",
                    )}
                  </>
                )}
              </>
            )}
          </div>
          {latest && origin(latest)}
          {catalog?.models.some((model) => !model.archived) &&
            !patient.archived &&
            (paused || (latest && !latest.published)) && (
              <p>
                {paused
                  ? "Riprendi il piano prima di applicare un modello."
                  : "È già presente una bozza. Puoi modificarla senza sostituirla con un modello."}
              </p>
            )}
          {!readOnly && !catalog && (
            <p role="alert">Modelli non disponibili. Ricarica la pagina.</p>
          )}
          {active && !latest?.published && !paused && (
            <p>Il paziente vede ancora la versione {active.version}.</p>
          )}
          {latest ? (
            <Program version={latest} />
          ) : (
            <p>
              Nessun piano in corso.{!readOnly && " Prepara la libreria in Esercizi o salva una prima bozza."}
            </p>
          )}
        </>
      )}
      {tab === "Calendario" &&
        (latest ? (
          <>
            <p>
              Versione {latest.version} ·{" "}
              {latest.published ? "Pubblicata" : "Bozza"}
            </p>
            <Calendar version={latest} />
          </>
        ) : (
          <p>Nessuna seduta programmata.</p>
        ))}
      {tab === "Feedback" &&
        (records ? (
          <Monitor
            rows={records}
            today={new Date().toLocaleDateString("sv-SE", {
              timeZone: "Europe/Rome",
            })}
          />
        ) : (
          <p role="alert">Feedback non disponibile. Ricarica la pagina.</p>
        ))}
      {tab === "Storico" &&
        (!plans.length ? (
          <p>Nessuna modifica registrata.</p>
        ) : (
          plans.map((p) => (
            <div key={p.id} className={s.box}>
              <h2>
                {p.state === "closed" ? "Piano chiuso" : "Piano in corso"}
              </h2>
              {p.versions.map((v) => (
                <details key={v.id}>
                  <summary>
                    v{v.version} · {v.objective} ·{" "}
                    {v.published
                      ? new Date(v.published).toLocaleString("it-IT")
                      : "Bozza"}
                  </summary>
                  {!readOnly && !patient.archived &&
                    !paused &&
                    (!latest || latest.published) && (
                      <Editor {...props} source={v} duplicate />
                    )}
                  {origin(v)}
                  {!readOnly && catalog && v.published && !patient.archived && (
                    <SaveFromPlan studio={studio} source={v} list={list} />
                  )}
                  <Program version={v} />
                </details>
              ))}
              {p.events.map((e, i) => (
                <p key={i}>
                  {new Date(e.at).toLocaleString("it-IT")} · {events[e.action]}{" "}
                  v{e.version} · {e.author}
                </p>
              ))}
            </div>
          ))
        ))}
    </article>
  );
}
