import type { Item } from "./program";
export type Entry = Record<string, string>;
export type Report = {
  items: Entry[];
  after?: string;
  performed?: string;
  notes?: string;
  stopped: boolean;
};
export type Session = {
  plan: string;
  vid: string;
  day: string;
  version: number;
  objective: string;
  author: string;
  restrictions: string;
  changed: boolean;
  started: boolean;
  stopped: boolean;
  editable: boolean;
  items: Item[];
  history: { at: string; data: Report }[];
};
export const units = { sets: "Serie", reps: "Ripetizioni", seconds: "Secondi" };
export const fields = Object.keys(units) as (keyof typeof units)[];
export const last = (r: Session) => r.history.at(-1)?.data;
export const worked = (a: Entry) =>
  a.status === "Completo" || a.status === "Parziale";
export function outcome(r: Session) {
  const data = last(r);
  return r.stopped
    ? "Interrotta dal fisioterapista"
    : !data
      ? "Senza riscontro"
      : data.items.every((a) => a.status === "Completo")
        ? "Completa"
        : data.items.some(worked)
          ? "Parziale"
          : "Saltata";
}
export function fraction(e: Item, a?: Entry) {
  if (a?.status === "Completo") return 1;
  if (a?.status !== "Parziale") return 0;
  return fields.reduce((v, k) => (e[k] ? (v * Number(a[k])) / e[k] : v), 1);
}
export function percent(n: number, total: number) {
  return total ? Math.round((n * 100) / total) + "%" : "—";
}

export function metrics(calendar: Session[]) {
  const eligible = calendar.filter((r) => !r.stopped);
  const count = (label: string) =>
    eligible.filter((r) => outcome(r) === label).length;
  const n = eligible.length;
  const sent = n - count("Senza riscontro");
  const amounts = eligible.flatMap((r) =>
    r.items.map((e, i) => fraction(e, last(r)?.items[i])),
  );
  const total = amounts.reduce((sum, v) => sum + v, 0);
  return { count, n, sent, total, exercises: amounts.length };
}
