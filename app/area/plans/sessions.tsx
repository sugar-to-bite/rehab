"use client";
import { useEffect, useRef, useState } from "react";
import { date, Dose, Instructions } from "./program";
import { sessionAction } from "./actions";
import s from "./plans.module.css";

import {
  type Entry,
  type Report,
  type Session,
  units,
  fields,
  last,
  worked,
  outcome,
  fraction,
  percent,
  metrics,
} from "./session-metrics";
export type { Session } from "./session-metrics";
const reasons = [
  "Dolore",
  "Difficoltà eccessiva",
  "Stanchezza",
  "Mancanza di tempo",
  "Attrezzatura non disponibile",
  "Istruzioni poco chiare",
  "Altro",
];
function Summary({ row: r, data }: { row: Session; data: Report }) {
  return (
    <div className={s.stack}>
      {data.items.some(worked) && (
        <p>
          Eseguita il {date(data.performed!)} · Dolore dopo la seduta{" "}
          {data.after}/10
        </p>
      )}
      {r.items.map((e, i) => {
        const a = data.items[i];
        return (
          <div key={i} className={s.box}>
            <h3>
              {e.name} · {a.status}
            </h3>
            <div>
              Prescrizione · <Dose item={e} />
            </div>
            {a.status === "Parziale" && (
              <p>
                Svolto ·{" "}
                {fields
                  .filter((k) => e[k])
                  .map((k) => units[k] + " " + a[k])
                  .join(" · ")}
              </p>
            )}
            {worked(a) && (
              <p>
                Dolore durante {a.pain}/10 · Difficoltà {a.effort}/5
              </p>
            )}
            {a.status !== "Completo" && (
              <p>
                {a.reason}
                {a.reason === "Altro" && " · " + a.detail}
              </p>
            )}
            {a.notes && <p>{a.notes}</p>}
          </div>
        );
      })}
      {data.notes && <p>Note · {data.notes}</p>}
    </div>
  );
}
function History({ row }: { row: Session }) {
  return (
    <>
      {row.history
        .slice()
        .reverse()
        .map(({ data, at }, i) => (
          <details key={at} open={i === 0}>
            <summary>
              {i
                ? "Versione precedente"
                : row.history.length > 1
                  ? "Feedback modificato"
                  : "Feedback inviato"}{" "}
              ·{" "}
              {new Date(at).toLocaleString("it-IT", {
                timeZone: "Europe/Rome",
              })}
            </summary>
            <Summary row={row} data={data} />
          </details>
        ))}
    </>
  );
}
function choice(
  label: string,
  value: string,
  values: string[],
  onChange: (value: string) => void,
) {
  return (
    <label>
      {label}
      <select
        required
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Seleziona</option>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
const pain = Array.from({ length: 11 }, (_, i) => String(i));
function Questionnaire({
  row: r,
  today,
  user,
  studio,
  update,
}: {
  row: Session;
  today: string;
  user: string;
  studio: string;
  update: (rows: Session[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [data, set] = useState<Report | null>(null);
  const [review, preview] = useState(false);
  const [busy, wait] = useState(false);
  const [message, tell] = useState("");
  const key = ["rehab", user, r.vid, r.day, r.history.length].join(":");
  const send = (answers?: Report) =>
    sessionAction(studio, r.plan, r.day, r.vid, r.history.length, answers);
  const initial = useRef("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (review) heading.current?.focus();
  }, [review]);
  const editing = data !== null;
  useEffect(() => {
    if (!editing) return;
    if (!dialog.current?.open) {
      dialog.current?.showModal();
      heading.current?.focus();
    }
    let active = true;
    async function refresh() {
      try {
        const result = await sessionAction(
          studio,
          r.plan,
          r.day,
          r.vid,
          r.history.length,
        );
        if (!active) return;
        if (result.error?.startsWith("Accesso revocato")) {
          set(null);
          dialog.current?.close();
          update([]);
          window.location.reload();
          return;
        }
        const current: Session = result.data?.find(
          (x: Session) => x.plan === r.plan && x.day === r.day,
        );
        if (!current || current.history.length !== r.history.length) {
          tell("Seduta aggiornata. Ricarica la pagina.");
          return;
        }
        if (current.stopped !== r.stopped || current.changed !== r.changed)
          update(result.data);
      } catch {
        if (active)
          tell(
            "Connessione persa. Verifica lo stato del piano prima di proseguire.",
          );
      }
    }
    const timer = setInterval(refresh, 10000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [editing, r, studio, update]);
  async function open() {
    wait(true);
    tell("");
    try {
      const result = await send();
      if (result.error || !result.data) {
        tell(result.error || "Seduta non disponibile");
        return;
      }
      update(result.data);
      const row: Session = result.data.find(
        (x: Session) => x.plan === r.plan && x.day === r.day,
      );
      if (!row?.editable || row.history.length !== r.history.length) {
        tell("Seduta aggiornata. Controlla lo storico.");
        return;
      }
      let draft;
      try {
        draft = JSON.parse(sessionStorage.getItem(key) || "null");
      } catch {
        /* Storage facoltativo */
      }
      const saved = last(row) || {
        items: row.items.map(() => ({})),
        performed: row.day,
        stopped: row.stopped,
      };
      initial.current = JSON.stringify(saved);
      set(draft || saved);
      preview(false);
    } catch {
      tell("Apertura non riuscita. Riprova.");
    } finally {
      wait(false);
    }
  }
  function change(next: Report) {
    set(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      tell("Recupero locale non disponibile. Mantieni aperta questa pagina.");
    }
  }
  function close() {
    if (
      busy ||
      (JSON.stringify(data) !== initial.current &&
        !confirm("Scartare le modifiche non inviate?"))
    )
      return;
    set(null);
    dialog.current?.close();
    tell("");
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* Storage facoltativo */
    }
  }
  async function submit() {
    if (!data || busy) return;
    wait(true);
    tell("");
    try {
      const items = data.items.map((a) => {
        const entry: Entry = { status: a.status, notes: a.notes || "" };
        if (worked(a)) Object.assign(entry, { pain: a.pain, effort: a.effort });
        if (a.status === "Parziale")
          for (const k of fields) if (a[k]) entry[k] = a[k];
        if (a.status !== "Completo") {
          entry.reason = a.reason;
          if (a.reason === "Altro") entry.detail = a.detail;
        }
        return entry;
      });
      const result = await send({
        items,
        notes: data.notes,
        stopped: r.stopped,
        ...(items.some(worked)
          ? { performed: data.performed, after: data.after }
          : {}),
      });
      if (!result.data) {
        tell(result.error || "Riprova");
        return;
      }
      update(result.data);
      dialog.current?.close();
      set(null);
      tell("Feedback registrato");
      try {
        sessionStorage.removeItem(key);
      } catch {
        /* Storage facoltativo */
      }
    } catch {
      tell("Invio non confermato. Riprova senza ricompilare.");
    } finally {
      wait(false);
    }
  }
  const title = r.objective + " · v" + r.version + " · " + date(r.day);
  return (
    <div className={s.stack}>
      <div className={s.row}>
        <strong>
          {title} · {r.author}
        </strong>
        {r.editable && (
          <button
            className={last(r) || r.day !== today ? "button" : "button primary"}
            disabled={busy}
            ref={trigger}
            onClick={open}
          >
            {busy
              ? "Attendi…"
              : last(r)
                ? "Correggi feedback"
                : r.stopped
                  ? "Registra interruzione"
                  : r.started
                    ? "Riprendi seduta"
                    : r.day === today
                      ? "Inizia seduta"
                      : "Registra seduta passata"}
          </button>
        )}
      </div>
      {r.stopped && (
        <p>Interrotta dal fisioterapista. Non proseguire gli esercizi.</p>
      )}
      {!data && message && <p role="status">{message}</p>}
      <History row={r} />
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-label="Feedback seduta"
        onClose={() => trigger.current?.focus()}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        {data && (
          <form
            className={s.stack}
            onSubmit={(e) => {
              e.preventDefault();
              if (review) {
                void submit();
                return;
              }
              const bad = data.items.findIndex(
                (a, i) =>
                  a.status === "Parziale" && fraction(r.items[i], a) >= 1,
              );
              if (bad >= 0) {
                tell(
                  "Riduci la quantità svolta o seleziona Completo per " +
                    r.items[bad].name,
                );
                dialog.current
                  ?.querySelector<HTMLInputElement>('[name="sets' + bad + '"]')
                  ?.focus();
                return;
              }
              preview(true);
              tell("");
              dialog.current?.scrollTo(0, 0);
            }}
          >
            <div className={s.row}>
              <h2 ref={heading} tabIndex={-1}>
                {review ? "Riepilogo" : "Seduta"} · {title}
              </h2>
              <button
                className="button"
                type="button"
                aria-label="Chiudi"
                onClick={close}
              >
                ×
              </button>
            </div>
            {r.changed && (
              <p role="status">
                Piano aggiornato. Questo feedback resta associato alla versione{" "}
                {r.version}.
              </p>
            )}
            {r.stopped ? (
              <strong role="alert">
                Piano interrotto. Fermati e registra solo quanto già svolto.
              </strong>
            ) : (
              <p>{r.restrictions}</p>
            )}
            {review ? (
              <Summary row={r} data={data} />
            ) : (
              <>
                {r.items.map((e, i) => {
                  const a = data.items[i];
                  function patch(values: Entry) {
                    change({
                      ...data!,
                      items: data!.items.map((old, j) =>
                        j === i ? { ...old, ...values } : old,
                      ),
                    });
                  }
                  return (
                    <div className={s.box} key={i}>
                      <h3>
                        {i + 1}. {e.name}
                      </h3>
                      {!r.stopped && (
                        <>
                          <Dose item={e} />
                          <p>{e.notes}</p>
                          <details>
                            <summary>Istruzioni</summary>
                            <Instructions exercise={e} />
                          </details>
                        </>
                      )}
                      {choice(
                        "Esito",
                        a.status,
                        ["Completo", "Parziale", "Saltato"],
                        (status) => patch({ status }),
                      )}
                      {worked(a) && (
                        <div className={s.grid}>
                          {choice(
                            "Dolore durante · 0–10",
                            a.pain,
                            pain,
                            (pain) => patch({ pain }),
                          )}
                          {choice(
                            "Difficoltà · 1 molto facile, 5 molto difficile",
                            a.effort,
                            ["1", "2", "3", "4", "5"],
                            (effort) => patch({ effort }),
                          )}
                        </div>
                      )}
                      {a.status === "Parziale" && (
                        <div className={s.grid}>
                          {fields
                            .filter((k) => e[k] > 0)
                            .map((k) => (
                              <label key={k}>
                                {units[k]} · su {e[k]}
                                <input
                                  name={k + i}
                                  type="number"
                                  min={1}
                                  max={e[k]}
                                  required
                                  value={a[k] || ""}
                                  onChange={(ev) =>
                                    patch({ [k]: ev.target.value })
                                  }
                                />
                              </label>
                            ))}
                        </div>
                      )}
                      {a.status && a.status !== "Completo" && (
                        <>
                          {choice("Motivo", a.reason, reasons, (reason) =>
                            patch({ reason }),
                          )}
                          {a.reason === "Altro" && (
                            <label>
                              Specifica il motivo
                              <input
                                required
                                pattern=".*\S.*"
                                value={a.detail || ""}
                                onChange={(ev) =>
                                  patch({ detail: ev.target.value })
                                }
                              />
                            </label>
                          )}
                        </>
                      )}
                      <label>
                        Note esercizio (facoltative)
                        <textarea
                          value={a.notes || ""}
                          maxLength={500}
                          onChange={(ev) => patch({ notes: ev.target.value })}
                        />
                      </label>
                    </div>
                  );
                })}
                {data.items.some(worked) && (
                  <>
                    <label>
                      Data di esecuzione
                      <input
                        required
                        type="date"
                        min={r.day}
                        max={today}
                        value={data.performed || ""}
                        onChange={(e) =>
                          change({ ...data, performed: e.target.value })
                        }
                      />
                    </label>
                    {choice(
                      "Dolore dopo la seduta · 0–10",
                      data.after || "",
                      pain,
                      (after) => change({ ...data, after }),
                    )}
                  </>
                )}
                <label>
                  Note seduta (facoltative)
                  <textarea
                    maxLength={1000}
                    value={data.notes || ""}
                    onChange={(e) => change({ ...data, notes: e.target.value })}
                  />
                </label>
              </>
            )}
            <div className={s.foot}>
              {message && <p role="alert">{message}</p>}
              <button type="button" className="button" onClick={close}>
                Annulla
              </button>
              {review && (
                <button
                  type="button"
                  className="button"
                  disabled={busy}
                  onClick={() => preview(false)}
                >
                  Modifica
                </button>
              )}
              <button className="button primary" disabled={busy}>
                {busy ? "Invio…" : review ? "Invia feedback" : "Riepilogo"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
export function Sessions({
  initial,
  todayOnly = false,
  ...props
}: {
  initial: Session[];
  todayOnly?: boolean;
  today: string;
  user: string;
  studio: string;
}) {
  const [rows, update] = useState(initial);
  const visible = todayOnly ? rows.filter(row=>row.day===props.today) : rows;
  if (!visible.length) return null;
  return (
    <section className={s.stack}>
      <h2>{todayOnly ? "Feedback di oggi" : "Sedute · oggi e ultimi 7 giorni"}</h2>
      {visible.map((row) => (
        <Questionnaire
          key={row.plan + row.day}
          row={row}
          update={update}
          {...props}
        />
      ))}
    </section>
  );
}

function mean(values: number[]) {
  return values.length
    ? Number((values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(1))
    : null;
}
export function Monitor({ rows, today }: { rows: Session[]; today: string }) {
  const [range, select] = useState("30");
  const [plan, filter] = useState("");
  const [start, from] = useState(today);
  const [end, to] = useState(today);
  const plans = rows.filter((r) => !plan || r.plan === plan);
  const since =
    range === "custom"
      ? start
      : range === "all"
        ? plans.at(-1)?.day || today
        : new Date(Date.parse(today) - (Number(range) - 1) * 86400000)
            .toISOString()
            .slice(0, 10);
  const until = range === "custom" ? end : today;
  const calendar = plans.filter((r) => r.day >= since && r.day <= until);
  const { count, n, sent, total, exercises } = metrics(calendar);
  const trend = calendar
    .slice()
    .reverse()
    .filter((r) => last(r)?.items.some(worked));
  return (
    <section className={s.stack}>
      <h2>Feedback</h2>
      <div className={s.grid + " " + s.filters}>
        <label>
          Piano
          <select value={plan} onChange={(e) => filter(e.target.value)}>
            <option value="">Tutti</option>
            {Array.from(new Set(rows.map((r) => r.plan))).map((id) => (
              <option key={id} value={id}>
                {rows.find((r) => r.plan === id)?.objective} · {id.slice(0, 6)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Periodo
          <select value={range} onChange={(e) => select(e.target.value)}>
            <option value="7">7 giorni</option>
            <option value="30">30 giorni</option>
            <option value="all">Intero piano</option>
            <option value="custom">Personalizzato</option>
          </select>
        </label>
        {range === "custom" && (
          <>
            <label>
              Dal
              <input
                type="date"
                max={today}
                value={start}
                onChange={(e) => from(e.target.value)}
              />
            </label>
            <label>
              Al
              <input
                type="date"
                max={today}
                value={end}
                onChange={(e) => to(e.target.value)}
              />
            </label>
          </>
        )}
      </div>
      {!since || !until || since > until || until > today ? (
        <p role="alert">Verifica le date del periodo.</p>
      ) : (
        <>
          <p>
            {date(since)} – {date(until)} · {n} sedute previste
          </p>
          <div className={s.grid}>
            {[
              ["Tasso di risposta", sent, n],
              ["Aderenza documentata", total, exercises],
              ["Completamento integrale", count("Completa"), n],
            ].map(([label, value, max]) => (
              <div key={label} className={s.box}>
                {label}
                <h3>{percent(+value, +max)}</h3>
                {Number((+value).toFixed(2))} / {max}{" "}
                {label === "Aderenza documentata"
                  ? "esercizi equivalenti"
                  : "sedute"}
              </div>
            ))}
          </div>
          <p>
            Complete {count("Completa")} · Parziali {count("Parziale")} ·
            Saltate {count("Saltata")} · Senza riscontro{" "}
            {count("Senza riscontro")} · Interrotte escluse{" "}
            {calendar.length - n}
          </p>
          <h3>Andamento per seduta</h3>
          {trend.length === 0 ? (
            <p>Nessun valore registrato.</p>
          ) : (
            trend.map((r) => {
              const d = last(r)!;
              const done = d.items.filter(worked);
              return (
                <div key={r.plan + r.day} className={s.box}>
                  <strong>
                    {date(r.day)} · {r.objective} · v{r.version}
                  </strong>
                  <div className={s.grid}>
                    {[
                      [
                        "Dolore medio durante",
                        mean(done.map((a) => +a.pain)),
                        10,
                      ],
                      ["Dolore dopo", Number(d.after), 10],
                      ["Difficoltà media", mean(done.map((a) => +a.effort)), 5],
                    ].map(([label, value, max]) => (
                      <label key={label}>
                        {label} · {value}/{max}
                        <br />
                        <meter
                          min={0}
                          max={Number(max)}
                          value={Number(value)}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              );
            })
          )}
          <h3>Calendario e storico</h3>
          {!calendar.length && <p>Nessuna seduta prevista nel periodo.</p>}
          {calendar.map((r) => (
            <details key={r.day + r.plan}>
              <summary>
                {date(r.day)} · {outcome(r)} · {r.objective} v{r.version}{" "}
                {r.history.length > 1 && " · Modificato"}
              </summary>
              <p>
                {r.author} · Piano {r.plan.slice(0, 6)}
              </p>
              {last(r) ? (
                <History row={r} />
              ) : (
                r.items.map((e, i) => (
                  <p key={i}>
                    {e.name} · <Dose item={e} />
                  </p>
                ))
              )}
            </details>
          ))}
        </>
      )}
    </section>
  );
}
