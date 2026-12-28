import s from "./plans.module.css";
export type Exercise = {
  id: string;
  name: string;
  description: string;
  instructions: string;
  region: string;
  equipment: string;
  variants: string;
  video: string;
};
export type Item = Exercise & {
  days: number[];
  sets: number;
  reps: number;
  seconds: number;
  rest: number;
  load: string;
  notes: string;
};
export type Draft = {
  objective: string;
  phase: string;
  restrictions: string;
  starts: string;
  weeks: number;
  items: Item[];
};
export type Version = Draft & {
  id: string;
  version: number;
  author: string;
  published: string | null;
};
export type Plan = {
  id: string;
  revision: string;
  state: "open" | "paused" | "closed";
  versions: Version[];
  events: { author: string; at: string; action: string; version: number }[];
};
export function date(start: string, i = 0) {
  return start
    ? new Date(Date.parse(start) + 86400000 * i).toLocaleDateString("it-IT", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Giorno " + (i + 1);
}
export function Instructions({ exercise: e }: { exercise: Exercise }) {
  return (
    <>
      {[
        e.region,
        e.description,
        e.instructions,
        e.equipment && "Attrezzi · " + e.equipment,
        e.variants && "Varianti · " + e.variants,
      ]
        .filter(Boolean)
        .map((v, i) => (
          <p key={i}>{v}</p>
        ))}
      {e.video && (
        <a href={e.video} target="_blank" rel="noreferrer">
          Video esercizio ↗
        </a>
      )}
    </>
  );
}
function dayIndex(v: Draft, today: string) {
  return (Date.parse(today) - Date.parse(v.starts)) / 86400000;
}

export function Dose({ item: e }: { item: Item }) {
  return (
    <strong>
      {e.sets} serie{e.reps ? " × " + e.reps + " rip." : ""}
      {e.seconds ? " · " + e.seconds + " s" : ""} · Recupero {e.rest} s{" "}
      {e.load}
    </strong>
  );
}

export function Today({ version: v, today, programHref }: { version: Version; today: string; programHref?: string }) {
  const day = dayIndex(v, today);
  const scheduled = v.items.map((item, index) => ({ item, index }))
    .filter(({ item }) => item.days.includes(day));
  return (
    <div className={s.today}>
      {programHref ? <h2>Seduta di oggi</h2> : <>
        <h3>{v.objective}</h3>
        <small>{v.author} · v{v.version}</small>
      </>}
      {day < 0 ? <p>Il piano inizia il {date(v.starts)}.</p>
        : day >= v.weeks * 7 ? <p>Calendario terminato il {date(v.starts, v.weeks * 7 - 1)}.</p>
        : !scheduled.length ? <p>Riposo · Nessun esercizio previsto oggi.</p>
        : <>
          {v.restrictions && <p>Precauzioni · {v.restrictions}</p>}
          {scheduled.map(({ item, index }) => (
            <div className={s.task} key={index}>
              <span>{item.name}</span>
              <Dose item={item} />
              <a href={`${programHref ?? ""}#exercise-${v.id}-${index}`} aria-label={`Istruzioni per ${item.name}`}>
                Istruzioni {programHref ? "→" : "↓"}
              </a>
            </div>
          ))}
        </>}
    </div>
  );
}

export function Calendar({ version: v, today }: { version: Draft; today?: string }) {
  const week = today ? Math.floor(dayIndex(v, today) / 7) : 0;
  return (
    <div className={s.stack}>
      <h3>Calendario</h3>
      {Array.from({ length: v.weeks }, (_, w) => (
        <details key={w} open={w === Math.max(0, Math.min(week, v.weeks - 1))}>
          <summary>
            Settimana {w + 1} · {date(v.starts, w * 7)}
          </summary>
          {Array.from({ length: 7 }, (_, i) => {
            const d = w * 7 + i;
            return (
              <p key={d}>
                <strong>{date(v.starts, d)}</strong> ·{" "}
                {v.items
                  .filter((e) => e.days.includes(d))
                  .map((e) => e.name)
                  .join(", ") || "Riposo"}
              </p>
            );
          })}
        </details>
      ))}
    </div>
  );
}
export function Program({ version: v, today, showCalendar=true }: { version: Version; today?: string; showCalendar?:boolean }) {
  return (
    <div className={s.stack}>
      <div>
        <span
          className={
            "pill " + (v.published ? "green" : v.version > 1 ? "blue" : "amber")
          }
        >
          {v.published
            ? "Pubblicato"
            : v.version > 1
              ? "In revisione"
              : "Bozza"}{" "}
          · v{v.version}
        </span>
      </div>
      <h2>{v.objective}</h2>
      <p>
        {v.author} · {date(v.starts)} – {date(v.starts, v.weeks * 7 - 1)}
      </p>
      {v.phase && <p>Fase · {v.phase}</p>}
      {v.restrictions && <p>Precauzioni · {v.restrictions}</p>}
      {v.items.map((e, i) => (
        <div className={s.box} key={i} id={today ? `exercise-${v.id}-${i}` : undefined} tabIndex={today ? -1 : undefined}>
          <h3>{e.name}</h3>
          <Dose item={e} />
          <Instructions exercise={e} />
          <p>{e.notes}</p>
        </div>
      ))}
      {showCalendar && <Calendar version={v} today={today} />}
    </div>
  );
}
