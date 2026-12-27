"use client";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { save } from "./actions";
import { Instructions, type Exercise } from "./program";
import s from "./plans.module.css";

export function Modal({
  label,
  title,
  children,
  accept = "Salva",
  onSave,
  primary = false,
  review = false,
  context,
  destructive = false,
  isDirty,
  validate,
  reset,
  draftOnly = false,
  dialogClassName,
}: {
  label: string;
  title: string;
  children: ReactNode;
  accept?: string;
  onSave: (data: FormData, publish: boolean) => Promise<string>;
  primary?: boolean;
  review?: boolean;
  context?: string;
  destructive?: boolean;
  isDirty?: () => boolean;
  validate?: (publish: boolean) => boolean;
  reset?: () => void;
  draftOnly?: boolean;
  dialogClassName?: string;
}) {
  const [approved, approve] = useState(false);
  const contextId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const discard = useRef<HTMLDialogElement>(null);
  function requestClose() {
    if (busy) return;
    const changed = isDirty ? isDirty() : Array.from(
      ref.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[name], textarea[name]") ?? []
    ).some(field => field.value !== field.defaultValue);
    if (changed) discard.current?.showModal();
    else ref.current?.close();
  }
  const [busy, startSaving] = useTransition();
  const [publishing, setPublishing] = useState(false);
  const [open, setOpen] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);
  return (
    <>
      <button
        className={destructive ? `button ${s.warning}` : primary ? "button primary" : "button"}
        onClick={() => {
          reset?.();
          approve(false);
          setOpen(true);
          setError("");
        }}
      >
        {label}
      </button>
      <dialog
        className={[s.dialog, dialogClassName].filter(Boolean).join(" ")}
        aria-label={title}
        ref={ref}
        onCancel={(e) => {
          e.preventDefault();
          requestClose();
        }}
        onClose={() => setOpen(false)}
      >
        {open && (
          <form
            noValidate={draftOnly}
            onSubmit={(e) => {
              e.preventDefault();
              if (busy) return;
              const publish =
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                  "value",
                ) === "publish";
              if (publish && (!review || !approved)) return;
              if (validate && !validate(publish)) {
                setError("");
                const form = e.currentTarget;
                requestAnimationFrame(() => {
                  const field = form.querySelector<HTMLElement>('[aria-invalid="true"]');
                  field?.focus({ preventScroll: true });
                  field?.scrollIntoView({ block: "center" });
                });
                return;
              }
              setPublishing(publish);
              const data = new FormData(e.currentTarget);
              // Chiudi insieme al render che riceve la nuova revisione dal server.
              startSaving(async () => {
                try {
                  const msg = await onSave(data, publish);
                  startSaving(() => {
                    setError(msg);
                    if (!msg) setOpen(false);
                  });
                } catch {
                  setError("Connessione interrotta. Verifica prima di riprovare.");
                }
              });
            }}
          >
            <div className={s.row}>
              <h2>{title}</h2>
              <button
                className="button ghost"
                type="button"
                aria-label="Chiudi"
                disabled={busy}
                onClick={requestClose}
              >
                ×
              </button>
            </div>
            <div
              className={s.stack}
              inert={busy}
              onChange={() => approve(false)}
              onClick={(e) => {
                if ((e.target as Element).closest("button")) approve(false);
              }}
            >
              {children}
            </div>
            <div className={s.foot}>
              {context && <strong id={contextId} className={s.recipient}>{context}</strong>}
              {error && <p role="alert">{error}</p>}
              {review && (
                <label className={s.row}>
                  <input
                    type="checkbox"
                    aria-describedby={context ? contextId : undefined}
                    checked={approved}
                    onChange={(e) => approve(e.target.checked)}
                  />
                  Ho verificato dosi, istruzioni e calendario
                </label>
              )}
              <button
                className="button ghost"
                type="button"
                disabled={busy}
                onClick={requestClose}
              >
                Annulla
              </button>
              <button
                disabled={busy}
                aria-busy={busy && !publishing}
                className={
                  destructive ? `button ${s.danger}` : accept === "Salva bozza" ? "button" : "button primary"
                }
              >
                {busy && !publishing ? <span className="working" role="status">
                  {destructive && accept==="Chiudi definitivamente" ? "Chiusura…" : destructive || accept === "Conferma" ? "Aggiornamento…" : "Salvataggio…"}
                </span> : accept}
              </button>
              {accept === "Salva bozza" && !draftOnly && (
                <button
                  value="publish"
                  aria-busy={busy && publishing}
                  disabled={busy || !approved}
                  className="button primary"
                >
                  {busy && publishing ? <span className="working" role="status">Pubblicazione…</span> : "Approva e pubblica"}
                </button>
              )}
            </div>
          </form>
        )}
      </dialog>
      <dialog ref={discard} className={`${s.dialog} ${s.discard}`} aria-labelledby={contextId + "-discard"}>
        <h2 id={contextId + "-discard"}>Scartare le modifiche?</h2>
        <p>Le modifiche non salvate andranno perse.</p>
        <div className={s.row}>
          <button type="button" className="button" onClick={() => discard.current?.close()}>
            Continua a modificare
          </button>
          <button type="button" className={`button ${s.danger}`} onClick={() => {
            discard.current?.close();
            ref.current?.close();
          }}>Scarta modifiche</button>
        </div>
      </dialog>
    </>
  );
}
const fields = {
  name: "Nome esercizio",
  region: "Distretto",
  description: "Descrizione",
  instructions: "Istruzioni",
  equipment: "Attrezzatura",
  variants: "Varianti",
  video: "Video HTTPS",
};
export function Library({
  studio,
  list,
}: {
  studio: string;
  list: Exercise[];
}) {
  function edit(e?: Exercise) {
    return (
      <Modal
        label={e ? "Modifica" : "Nuovo esercizio"}
        title={e ? "Modifica esercizio" : "Nuovo esercizio"}
        primary={!e}
        onSave={(data) => save(studio, { kind: "exercise", id: e?.id, data })}
      >
        {Object.entries(fields).map(([k, label]) => (
          <label key={k}>
            {label}
            {k === "instructions" ? (
              <textarea
                name={k}
                required
                maxLength={2000}
                defaultValue={e?.instructions}
              />
            ) : (
              <input
                name={k}
                required={k === "name"}
                maxLength={k === "name" ? 120 : 800}
                defaultValue={e?.[k as keyof Exercise]}
                type={k === "video" ? "url" : "text"}
                pattern={k === "video" ? "https://.+" : undefined}
              />
            )}
          </label>
        ))}
      </Modal>
    );
  }
  return (
    <div className={s.stack}>
      <div className={s.row}>
        <h2>Libreria personale</h2>
        {edit()}
      </div>
      <p>
        Gli esercizi sono disponibili per tutti i tuoi pazienti dello studio. Le
        modifiche non cambiano i piani già salvati.
      </p>
      {list.map((e) => (
        <article className={s.box} key={e.id}>
          <div className={s.row}>
            <h3>{e.name}</h3>
            {edit(e)}
          </div>
          <Instructions exercise={e} />
        </article>
      ))}
    </div>
  );
}
