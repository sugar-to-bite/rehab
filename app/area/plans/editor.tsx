"use client";
import { useId, useState } from "react";
import { Modal } from "./library";
import { save } from "./actions";
import {
  date,
  Instructions,
  type Draft,
  type Exercise,
  type Version,
  type Item,
} from "./program";
import s from "./plans.module.css";
export function Editor({
  studio,
  card,
  recipient,
  targetVersion,
  linked,
  list,
  expected,
  source,
  duplicate = false,
}: {
  studio: string;
  card: string;
  recipient: string;
  targetVersion: number;
  linked: boolean;
  list: Exercise[];
  expected: string | null;
  source?: Version;
  duplicate?: boolean;
}) {
  function initial(): Draft {
    const today = new Date().toLocaleDateString("sv-SE", {
      timeZone: "Europe/Rome",
    });
    return {
      starts: duplicate ? today : (source?.starts ?? today),
      weeks: source?.weeks ?? 1,
      phase: source?.phase ?? "",
      objective: source?.objective ?? "",
      restrictions: source?.restrictions ?? "",
      items: source?.items ?? [],
    };
  }
  const [v, set] = useState(initial);
  const [baseline, setBaseline] = useState(v);
  const [check, setCheck] = useState<"draft" | "publish" | null>(null);
  const id = useId();
  const missingPhase = check === "publish" && !v.phase.trim();
  const missingDose = (item: Item) => !item.reps && !item.seconds;
  function invalid(condition: boolean, key: string) {
    return condition
      ? { "aria-invalid": true, "aria-describedby": id + key }
      : {};
  }
  const label = duplicate ? "Duplica" : source ? "Modifica" : "Nuovo piano";
  return (
    <Modal
      label={label}
      primary={!duplicate}
      title={duplicate ? "Duplica piano" : label}
      reset={() => {
        const draft = initial();
        set(draft);
        setBaseline(draft);
        setCheck(null);
      }}
      isDirty={() => JSON.stringify(v) !== JSON.stringify(baseline)}
      review={linked}
      context={`${recipient} · Scheda ${card.slice(0, 8)} · v${targetVersion}`}
      accept="Salva bozza"
      validate={(publish) => {
        setCheck(publish ? "publish" : "draft");
        return (
          !v.items.some(missingDose) &&
          (!publish ||
            (!!v.phase.trim() &&
              v.items.length > 0 &&
              v.items.every((item) => item.days.length > 0)))
        );
      }}
      onSave={(_, publish) => {
        return save(studio, {
          kind: "plan",
          card,
          expected,
          operation: publish ? "publish" : "save",
          body: v,
          approved: publish,
        });
      }}
    >
      {!linked && <p>Collega il paziente per pubblicare.</p>}
      <label>
        Obiettivo
        <input
          required
          maxLength={500}
          placeholder="Es. recupero della mobilità"
          value={v.objective}
          onChange={(e) => set({ ...v, objective: e.target.value })}
        />
      </label>
      <div className={s.grid}>
        <label>
          Fase
          <input
            maxLength={120}
            value={v.phase}
            {...invalid(missingPhase, "phase")}
            onChange={(e) => set({ ...v, phase: e.target.value })}
          />
        </label>
        <label>
          Inizio
          <input
            type="date"
            required
            min="1900-01-01"
            max="9998-12-31"
            value={v.starts}
            onChange={(e) => set({ ...v, starts: e.target.value })}
          />
        </label>
        <Weeks v={v} set={set} />
      </div>
      {missingPhase && (
        <p role="alert" id={id + "phase"}>
          Indica la fase per pubblicare.
        </p>
      )}
      <label>
        Precauzioni e limitazioni
        <textarea
          maxLength={2000}
          value={v.restrictions}
          onChange={(e) => set({ ...v, restrictions: e.target.value })}
        />
      </label>
      <Schedule v={v} set={set} list={list} check={check} />
    </Modal>
  );
}

type DraftFields = { v: Draft; set: (draft: Draft) => void };
export function Weeks({ v, set }: DraftFields) {
  return (
    <label>
      Settimane
      <select
        value={v.weeks}
        onChange={(e) => {
          const weeks = +e.target.value;
          set({
            ...v,
            weeks,
            items: v.items.map((item) => ({
              ...item,
              days: item.days.filter((d) => d < weeks * 7),
            })),
          });
        }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i}>{i + 1}</option>
        ))}
      </select>
    </label>
  );
}
export function Schedule({
  v,
  set,
  list,
  check,
  template = false,
}: DraftFields & {
  list: Exercise[];
  check: "draft" | "publish" | null;
  template?: boolean;
}) {
  const id = useId();
  const empty = check === "publish" && !v.items.length;
  const missingDose = (item: Item) => !item.reps && !item.seconds;
  function invalid(condition: boolean, key: string) {
    return condition
      ? { "aria-invalid": true, "aria-describedby": id + key }
      : {};
  }
  function update(i: number, change: Partial<Item>) {
    set({
      ...v,
      items: v.items.map((e, j) => (i === j ? { ...e, ...change } : e)),
    });
  }
  return (
    <>
      {v.items.map((item, i) => (
        <div className={s.box} key={i}>
          <div className={s.row}>
            <h3>{item.name}</h3>
            <button
              type="button"
              className="button"
              onClick={() =>
                set({ ...v, items: v.items.filter((_, j) => i !== j) })
              }
            >
              Rimuovi
            </button>
          </div>
          {template && !list.some((e) => e.id === item.id) && (
            <p role="alert">
              Esercizio non disponibile. Rimuovilo e scegli un sostituto dalla
              libreria.
            </p>
          )}
          <Instructions exercise={item} />
          {check && missingDose(item) && (
            <p role="alert" id={id + "dose" + i}>
              Esercizio {i + 1} · {item.name} — Indica le ripetizioni o la
              durata in secondi.
            </p>
          )}
          <div className={s.grid}>
            {(["sets", "reps", "seconds", "rest"] as const).map((key, j) => (
              <label key={key}>
                {["Serie", "Ripetizioni", "Durata (s)", "Recupero (s)"][j]}
                <input
                  type="number"
                  {...invalid(
                    !!check &&
                      missingDose(item) &&
                      (key === "reps" || key === "seconds"),
                    "dose" + i,
                  )}
                  required={key === "sets"}
                  min={key === "sets" ? 1 : 0}
                  max={[999, 9999, 86400, 86400][j]}
                  value={item[key] || ""}
                  placeholder="0"
                  onChange={(e) => update(i, { [key]: +e.target.value })}
                />
              </label>
            ))}
            {!template && (
              <label>
                Carico
                <input
                  value={item.load}
                  onChange={(e) => update(i, { load: e.target.value })}
                />
              </label>
            )}
          </div>
          {!template && (
            <label>
              Note per il paziente
              <textarea
                value={item.notes}
                onChange={(e) => update(i, { notes: e.target.value })}
              />
            </label>
          )}
          <strong>Giorni di esecuzione · {item.days.length} sedute</strong>
          {check === "publish" && !item.days.length && (
            <p role="alert" id={id + "days" + i}>
              Esercizio {i + 1} · {item.name} — Seleziona almeno un giorno{" "}
              {template ? "per salvare il modello" : "per pubblicare"}.
            </p>
          )}
          {Array.from({ length: v.weeks }, (_, w) => (
            <div
              className={s.week}
              key={w}
              role="group"
              aria-labelledby={id + "week" + i + "-" + w}
            >
              <strong id={id + "week" + i + "-" + w}>
                Settimana {w + 1}
                {v.starts &&
                  ` · ${date(v.starts, w * 7)} – ${date(v.starts, w * 7 + 6)}`}
              </strong>
              <div className={s.days}>
                {Array.from({ length: 7 }, (_, j) => {
                  const d = w * 7 + j,
                    selected = item.days.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      className="button"
                      aria-pressed={selected}
                      {...invalid(
                        check === "publish" && !item.days.length && d === 0,
                        "days" + i,
                      )}
                      onClick={() =>
                        update(i, {
                          days: selected
                            ? item.days.filter((n) => n !== d)
                            : [...item.days, d],
                        })
                      }
                    >
                      {v.starts ? date(v.starts, d).slice(0, -5) : date("", d)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {v.weeks > 1 && (
            <button
              type="button"
              className="button"
              onClick={(event) => {
                const first = item.days.filter((d) => d < 7);
                const affected = [
                  ...new Set(
                    item.days
                      .filter((d) => d >= 7 && !first.includes(d % 7))
                      .map((d) => Math.floor(d / 7) + 1),
                  ),
                ].sort((a, b) => a - b);
                if (
                  affected.length &&
                  !window.confirm(
                    `${item.name} · Settimane interessate: ${affected.join(", ")}. ` +
                      "Alcuni giorni selezionati verranno rimossi. Sostituire la programmazione con quella della prima settimana?",
                  )
                ) {
                  event.stopPropagation();
                  return;
                }
                update(i, {
                  days: Array.from({ length: v.weeks }, (_, w) =>
                    first.map((d) => w * 7 + d),
                  ).flat(),
                });
              }}
            >
              Ripeti la prima settimana su tutte
            </button>
          )}
        </div>
      ))}
      {empty && (
        <p
          role="alert"
          id={id + "empty"}
          tabIndex={-1}
          aria-invalid={!list.length || undefined}
        >
          Aggiungi un esercizio per{" "}
          {template ? "salvare il modello" : "pubblicare il piano"}.
        </p>
      )}
      {list.length ? (
        <label>
          Aggiungi esercizio
          <select
            value=""
            disabled={v.items.length >= 40}
            {...invalid(empty, "empty")}
            onChange={(e) => {
              const exercise = list.find((a) => a.id === e.target.value);
              if (exercise)
                set({
                  ...v,
                  items: [
                    ...v.items,
                    {
                      ...exercise,
                      sets: 1,
                      reps: 0,
                      seconds: 0,
                      rest: 0,
                      load: "",
                      notes: "",
                      days: [],
                    },
                  ],
                });
            }}
          >
            <option value="">Scegli dalla libreria</option>
            {list.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p>Aggiungi prima un esercizio dalla scheda Esercizi.</p>
      )}
    </>
  );
}
