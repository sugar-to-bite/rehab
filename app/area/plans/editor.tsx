"use client";
import { useState } from "react";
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
  const label = duplicate ? "Duplica" : source ? "Modifica" : "Nuovo piano";
  function update(i: number, change: Partial<Item>) {
    set({
      ...v,
      items: v.items.map((e, j) => (i === j ? { ...e, ...change } : e)),
    });
  }
  return (
    <Modal
      label={label}
      primary={!duplicate}
      title={duplicate ? "Duplica piano" : label}
      reset={() => set(initial())}
      review={linked}
      context={`${recipient} · Scheda ${card.slice(0, 8)} · v${targetVersion}`}
      accept="Salva bozza"
      onSave={(_, publish) => {
        if (v.items.some((e) => !e.reps && !e.seconds))
          return Promise.resolve("Indica ripetizioni o durata.");
        if (
          publish &&
          (!v.phase.trim() ||
            !v.items.length ||
            v.items.some((e) => !e.days.length))
        )
          return Promise.resolve(
            "Indica la fase e programma almeno una seduta per ogni esercizio.",
          );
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
      </div>
      <label>
        Precauzioni e limitazioni
        <textarea
          maxLength={2000}
          value={v.restrictions}
          onChange={(e) => set({ ...v, restrictions: e.target.value })}
        />
      </label>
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
          <Instructions exercise={item} />
          <div className={s.grid}>
            {(["sets", "reps", "seconds", "rest"] as const).map((key, j) => (
              <label key={key}>
                {["Serie", "Ripetizioni", "Durata (s)", "Recupero (s)"][j]}
                <input
                  type="number"
                  required={key === "sets"}
                  min={key === "sets" ? 1 : 0}
                  max={[999, 9999, 86400, 86400][j]}
                  value={item[key] || ""}
                  placeholder="0"
                  onChange={(e) => update(i, { [key]: +e.target.value })}
                />
              </label>
            ))}
            <label>
              Carico
              <input
                value={item.load}
                onChange={(e) => update(i, { load: e.target.value })}
              />
            </label>
          </div>
          <label>
            Note per il paziente
            <textarea
              value={item.notes}
              onChange={(e) => update(i, { notes: e.target.value })}
            />
          </label>
          <strong>Giorni di esecuzione · {item.days.length} sedute</strong>
          {Array.from({ length: v.weeks }, (_, w) => (
            <div className={s.days} key={w}>
              {Array.from({ length: 7 }, (_, j) => {
                const d = w * 7 + j,
                  selected = item.days.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    className="button"
                    aria-pressed={selected}
                    onClick={() =>
                      update(i, {
                        days: selected
                          ? item.days.filter((n) => n !== d)
                          : [...item.days, d],
                      })
                    }
                  >
                    {date(v.starts, d).slice(0, -5)}
                  </button>
                );
              })}
            </div>
          ))}
          {v.weeks > 1 && (
            <button
              type="button"
              className="button"
              onClick={(event) => {
                const first = item.days.filter((d) => d < 7);
                const affected = [...new Set(item.days
                  .filter((d) => d >= 7 && !first.includes(d % 7))
                  .map((d) => Math.floor(d / 7) + 1))].sort((a, b) => a - b);
                if (affected.length && !window.confirm(
                  `${item.name} · Settimane interessate: ${affected.join(", ")}. ` +
                  "Alcuni giorni selezionati verranno rimossi. Sostituire la programmazione con quella della prima settimana?"
                )) {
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
      {list.length ? (
        <label>
          Aggiungi esercizio
          <select
            value=""
            disabled={v.items.length >= 40}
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
    </Modal>
  );
}
