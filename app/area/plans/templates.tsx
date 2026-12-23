"use client";
import { useState } from "react";
import { Modal } from "./library";
import { Schedule, Weeks } from "./editor";
import { saveTemplate } from "./actions";
import {
  date,
  Dose,
  Instructions,
  type Draft,
  type Exercise,
  type Item,
  type Version,
} from "./program";
import s from "./plans.module.css";

type ModelVersion = {
  version: number;
  name: string;
  weeks: number;
  items: Item[];
  created: string;
};
type Model = {
  id: string;
  revision: string;
  archived: boolean;
  versions: ModelVersion[];
};
export type Catalog = {
  models: Model[];
  origins: Record<string, { name: string; version: number }>;
};
type LibraryProps = { studio: string; list: Exercise[] };
const fields: Record<keyof Omit<Exercise, "id">, string> = {
  name: "Nome",
  description: "Descrizione",
  instructions: "Istruzioni",
  region: "Regione",
  equipment: "Attrezzatura",
  variants: "Varianti",
  video: "Video",
};
const keys = Object.keys(fields) as (keyof typeof fields)[];
function differences(item: Item, exercise: Exercise) {
  return keys.filter((key) => item[key] !== exercise[key]);
}
// Keep the allow-list aligned with template_items. Never spread a patient snapshot.
function refresh(item: Item, e: Exercise): Item {
  const { sets, reps, seconds, rest, days } = item;
  const {
    id,
    name,
    instructions,
    description,
    region,
    equipment,
    variants,
    video,
  } = e;
  return {
    id,
    name,
    instructions,
    description,
    region,
    equipment,
    variants,
    video,
    sets,
    reps,
    seconds,
    rest,
    days,
    notes: "",
    load: "",
  };
}
function Changes({ item, current }: { item: Item; current: Exercise }) {
  const changed = differences(item, current);
  if (!changed.length) return null;
  return (
    <div className={s.stack}>
      <strong>Modifiche in libreria · {item.name}</strong>
      {changed.map((key) => (
        <div key={key}>
          <b>{fields[key]}</b>
          <p>Modello · {item[key] || "—"}</p>
          <p>Libreria · {current[key] || "—"}</p>
        </div>
      ))}
    </div>
  );
}
function Name({
  value,
  change,
}: {
  value: string;
  change: (name: string) => void;
}) {
  return (
    <label>
      Nome del modello
      <input
        required
        pattern=".*\S.*"
        maxLength={120}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
export function SaveFromPlan({
  studio,
  source,
  list,
}: LibraryProps & { source: Version }) {
  const [name, set] = useState("");
  const [saved, done] = useState("");
  const missing = source.items.some(
    (item) => !list.some((e) => e.id === item.id),
  );
  return (
    <>
      <Modal
        label="Salva come modello"
        title="Salva come modello"
        context={
          "Piano pubblicato · v" +
          source.version +
          " · " +
          source.weeks +
          (source.weeks === 1 ? " settimana" : " settimane")
        }
        accept="Salva modello"
        reset={() => set("")}
        isDirty={() => !!name}
        onSave={async () => {
          if (missing)
            return "Aggiorna gli esercizi mancanti in un nuovo piano o crea il modello da zero.";
          const msg = await saveTemplate(studio, "from_plan", {
            source: source.id,
            name,
          });
          if (!msg) done(name);
          return msg;
        }}
      >
        <p>
          Assegna un nome senza riferimenti al paziente. Il modello include gli
          esercizi della tua libreria, le dosi numeriche e i giorni relativi.
          Date, note, carichi liberi e dati della scheda sono esclusi.
        </p>
        <Name value={name} change={set} />
        {source.items.map((item, i) => {
          const e = list.find((e) => e.id === item.id);
          return e ? (
            <div className={s.box} key={i}>
              <strong>{e.name}</strong>
              <Dose item={refresh(item, e)} />
              <Instructions exercise={e} />
              <p>Giorni · {item.days.map((d) => d + 1).join(", ")}</p>
            </div>
          ) : (
            <p key={i} role="alert">
              Esercizio {i + 1} non disponibile in libreria.
            </p>
          );
        })}
      </Modal>
      {saved && <span role="status">Modello salvato · {saved}</span>}
    </>
  );
}

function ModelEditor({
  studio,
  list,
  model,
}: LibraryProps & { model?: Model }) {
  const current = model?.versions[0];
  const initial: Draft = {
    objective: current?.name || "",
    phase: "",
    restrictions: "",
    starts: "",
    weeks: current?.weeks || 1,
    items: current?.items || [],
  };
  const [draft, set] = useState(initial);
  const [check, validate] = useState(false);
  const label = current ? "Modifica modello" : "Crea modello";
  const changed = draft.items.filter((item) => {
    const e = list.find((e) => e.id === item.id);
    return e && differences(item, e).length;
  });
  return (
    <Modal
      label={label}
      primary={!model}
      title={label}
      accept="Salva modello"
      context={
        current
          ? "Nuova versione · v" + (current.version + 1)
          : "Modello personale · v1"
      }
      reset={() => {
        set(initial);
        validate(false);
      }}
      isDirty={() => JSON.stringify(initial) !== JSON.stringify(draft)}
      validate={() => {
        validate(true);
        return (
          !!draft.items.length &&
          draft.items.every((e) => e.days.length && (e.reps || e.seconds))
        );
      }}
      onSave={() =>
        saveTemplate(studio, model ? "edit" : "create", {
          id: model?.id,
          revision: model?.revision,
          name: draft.objective,
          weeks: draft.weeks,
          items: draft.items.map(({ id, sets, reps, seconds, rest, days }) => ({
            id,
            sets,
            reps,
            seconds,
            rest,
            days,
          })),
        })
      }
    >
      <p>
        Usa un nome senza dati personali. Il giorno 1 corrisponderà alla data di
        inizio scelta per il paziente.
      </p>
      <div className={s.grid}>
        <Name
          value={draft.objective}
          change={(objective) => set({ ...draft, objective })}
        />
        <Weeks v={draft} set={set} />
      </div>
      {changed.map((item, i) => (
        <Changes
          key={i}
          item={item}
          current={list.find((e) => e.id === item.id)!}
        />
      ))}
      {!!changed.length && (
        <label>
          <input required type="checkbox" key={JSON.stringify(changed)} /> Usa i
          testi aggiornati nella nuova versione
        </label>
      )}
      <Schedule
        template
        v={draft}
        set={set}
        list={list}
        check={check ? "publish" : null}
      />
    </Modal>
  );
}
function Preview({ items, start = "" }: { items: Item[]; start?: string }) {
  return (
    <div className={s.stack}>
      {items.map((item, i) => (
        <div className={s.box} key={i}>
          <strong>
            {i + 1}. {item.name}
          </strong>
          <Dose item={item} />
          <p>{item.days.map((d) => date(start, d)).join(" · ")}</p>
          <Instructions exercise={item} />
        </div>
      ))}
    </div>
  );
}
export function TemplateLibrary({
  studio,
  list,
  models,
}: LibraryProps & { models: Model[] }) {
  const [query, search] = useState("");
  const [archived, show] = useState(false);
  const visible = models
    .filter(
      (m) =>
        m.archived === archived &&
        m.versions[0].name.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => a.versions[0].name.localeCompare(b.versions[0].name, "it"));
  const action = archived ? "Ripristina" : "Archivia";
  return (
    <section className={s.stack}>
      <div className={s.row}>
        <h2>Modelli personali</h2>
        <ModelEditor studio={studio} list={list} />
      </div>
      <p>
        Solo tu puoi usare questi modelli in questo studio. Per creare una bozza
        apri la scheda del paziente e scegli Piano.
      </p>
      <div className={s.row}>
        <label className={s.filters}>
          Cerca per nome
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <button
          className="button"
          aria-pressed={archived}
          onClick={() => show(!archived)}
        >
          {archived ? "✓ " : ""}Archiviati
        </button>
      </div>
      {!visible.length && (
        <p>
          {query
            ? "Nessun modello trovato. Cambia la ricerca."
            : archived
              ? "Nessun modello archiviato."
              : "Nessun modello. Creane uno o salva come modello un piano pubblicato."}
        </p>
      )}
      {visible.map((m) => {
        const v = m.versions[0];
        return (
          <article className={s.box} key={m.revision}>
            <div className={s.row}>
              <h3>
                {v.name} · v{v.version}
              </h3>
              {!archived && (
                <ModelEditor studio={studio} list={list} model={m} />
              )}
              <Modal
                label={action}
                title={action + " modello"}
                accept="Conferma"
                onSave={() =>
                  saveTemplate(studio, archived ? "restore" : "archive", {
                    id: m.id,
                    revision: m.revision,
                  })
                }
              >
                <p>
                  {action} «{v.name}»? Le bozze e i piani già creati resteranno
                  invariati.
                </p>
              </Modal>
            </div>
            <p>
              Settimane · {v.weeks} — Esercizi · {v.items.length}
            </p>
            {m.versions.map((version, i) => (
              <details key={version.version}>
                <summary>
                  {i ? "Versione precedente" : "Anteprima"} · {version.name} v
                  {version.version} ·{" "}
                  {new Date(version.created).toLocaleString("it-IT", {
                    timeZone: "Europe/Rome",
                  })}
                </summary>
                <Preview items={version.items} />
              </details>
            ))}
          </article>
        );
      })}
    </section>
  );
}

export function ApplyTemplate({
  studio,
  list,
  models,
  card,
  recipient,
  expected,
  targetVersion,
}: LibraryProps & {
  models: Model[];
  card: string;
  recipient: string;
  expected: string | null;
  targetVersion: number;
}) {
  const active = models
    .filter((m) => !m.archived)
    .sort((a, b) => a.versions[0].name.localeCompare(b.versions[0].name, "it"));
  const [selected, select] = useState("");
  const [choices, choose] = useState<Record<number, string>>({});
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/Rome",
  });
  const [start, dateFrom] = useState(today);
  const [objective, setObjective] = useState("");
  const model = active.find((m) => m.id === selected);
  const version = model?.versions[0];
  const preview: Item[] = [];
  const updates = version?.items.map((item, i) => {
    const e = list.find((e) => e.id === item.id);
    if (e) {
      preview.push(refresh(item, e));
      return differences(item, e).length ? (
        <Changes key={i} item={item} current={e} />
      ) : null;
    }
    const replacement = list.find((e) => e.id === choices[i]);
    if (replacement) preview.push(refresh(item, replacement));
    return (
      <label key={i}>
        {item.name} non disponibile · scegli come procedere
        <select
          required
          value={choices[i] || ""}
          onChange={(e) => choose({ ...choices, [i]: e.target.value })}
        >
          <option value="">Scegli</option>
          <option value="remove">Rimuovi dal piano</option>
          {list.map((e) => (
            <option key={e.id} value={e.id}>
              Sostituisci con {e.name}
            </option>
          ))}
        </select>
      </label>
    );
  });
  if (!active.length) return null;
  return (
    <Modal
      label="Crea piano da modello"
      title="Crea piano da modello"
      accept="Crea bozza"
      context={
        recipient + " · Scheda " + card.slice(0, 8) + " · v" + targetVersion
      }
      reset={() => {
        select("");
        choose({});
        dateFrom(today);
        setObjective("");
      }}
      isDirty={() => !!selected || !!objective || start !== today}
      onSave={(form) => {
        if (!model || !version || !preview.length)
          return Promise.resolve("Seleziona almeno un esercizio disponibile.");
        return saveTemplate(studio, "apply", {
          id: model.id,
          revision: model.revision,
          card,
          expected,
          objective,
          starts: start,
          preview,
          choices: version.items.map((_, i) => choices[i] || null),
          confirmRevision: form.has("revision"),
          confirmChanges: form.has("changes"),
        });
      }}
    >
      <label>
        Modello personale
        <select
          required
          value={selected}
          onChange={(e) => {
            select(e.target.value);
            choose({});
          }}
        >
          <option value="">Scegli un modello</option>
          {active.map((m) => (
            <option key={m.id} value={m.id}>
              {m.versions[0].name} · v{m.versions[0].version}
            </option>
          ))}
        </select>
      </label>
      {model && version && (
        <div className={s.stack} key={model.revision}>
          <label>
            Obiettivo per il paziente
            <input
              required
              pattern=".*\S.*"
              maxLength={500}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
            />
          </label>
          <label>
            Data di inizio
            <input
              required
              type="date"
              min="1900-01-01"
              max="9998-12-31"
              value={start}
              onChange={(e) => dateFrom(e.target.value)}
            />
          </label>
          {updates}
          {updates?.some(Boolean) && (
            <label>
              <input
                type="checkbox"
                required
                name="changes"
                key={JSON.stringify(choices)}
              />{" "}
              Confermo le modifiche rispetto al modello
            </label>
          )}
          <h3>
            Anteprima · {version.weeks}{" "}
            {version.weeks === 1 ? "settimana" : "settimane"}
          </h3>
          <Preview items={preview} start={start} />
          <p>
            Prima di pubblicare, modifica la bozza per indicare fase,
            precauzioni e carichi individuali.
          </p>
          {expected && (
            <label>
              <input type="checkbox" required name="revision" /> Confermo la
              creazione di una revisione. Il paziente continua a vedere il piano
              pubblicato.
            </label>
          )}
        </div>
      )}
    </Modal>
  );
}
