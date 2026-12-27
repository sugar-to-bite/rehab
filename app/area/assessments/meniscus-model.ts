export type Values = Record<string, string>;
type Option = readonly [string, string];
export type Field = {
  id: string;
  label: string;
  requirement: "required" | "conditional" | "optional";
  type?: "text" | "textarea" | "date" | "number";
  options?: readonly Option[];
  help?: string;
  when?: { field: string; values: string[] };
  min?: number;
  max?: number;
};
type Section = { title: string; description: string; references: string; fields: Field[] };
const options = (...items: Option[]) => items;
const presence = options(["absent", "Assenti documentati"], ["present", "Presenti"], ["unknown", "Non chiarito"]);
const measurement = options(["measured", "Valutato / misurato"], ["not_measured", "Non rilevato"], ["not_applicable", "Non applicabile"], ["unknown", "Dato non disponibile"]);
const when = (field: string, ...values: string[]) => ({ field, values });
const f = (id: string, label: string, extra: Partial<Field> = {}): Field => ({ id, label, requirement: "required", ...extra });
const detail = (id: string, label: string, field: string, ...values: string[]) => f(id, label, { type: "textarea", requirement: "conditional", when: when(field, ...values) });
const measureDetails = (prefix: string, label: string): Field[] => [
  f(prefix + "Status", label, { options: measurement }),
  detail(prefix + "Reason", "Motivo della mancata valutazione / applicabilità", prefix + "Status", "not_measured", "not_applicable", "unknown"),
];

export const sections: Section[] = [
  {
    title: "Intervento", description: "Conferma la procedura e la provenienza delle informazioni.",
    references: "MEN-KU-0016/0018/0019/0033 · MEN-REG-009/012",
    fields: [
      f("assessmentDate", "Data della valutazione", { type: "date" }),
      f("side", "Ginocchio interessato", { options: options(["right", "Destro"], ["left", "Sinistro"]) }),
      f("procedureConfirmed", "Meniscectomia parziale confermata", { options: options(["confirmed", "Confermata"], ["unknown", "Da chiarire"]) }),
      f("operationDate", "Data dell’intervento", { type: "date" }),
      f("procedureSource", "Provenienza dei dati sull’intervento", { options: options(["report", "Referto operatorio"], ["surgeon", "Indicazione del chirurgo"], ["reported", "Riferito dal paziente"], ["other", "Altra fonte"], ["unknown", "Non disponibile"]) }),
      f("associated", "Procedure associate", { options: presence }),
      detail("associatedDetails", "Quali procedure o lesioni associate?", "associated", "present"),
      f("compartment", "Menisco interessato", { requirement: "optional", options: options(["medial", "Mediale"], ["lateral", "Laterale"], ["both", "Entrambi"], ["unknown", "Non noto"]) }),
      f("lesion", "Descrizione della lesione / resezione", { requirement: "optional", type: "textarea" }),
    ],
  },
  {
    title: "Screening", description: "Registra l’esito del tuo screening, gli approfondimenti e i consulti.",
    references: "MEN-KU-0026/0039/0125/0126 · MEN-REG-001/003/004",
    fields: [
      f("screening", "Esito dello screening", { options: options(["appropriate", "Appropriato al percorso"], ["concurrent", "Consulto concomitante necessario"], ["refer", "Invio prima del trattamento"], ["incomplete", "Screening da completare"]) }),
      f("concerns", "Elementi che richiedono approfondimento", { options: options(["absent", "Nessuno rilevato allo screening"], ["present", "Presenti"], ["not_assessed", "Non valutati"]) }),
      detail("concernDetails", "Reperti, sintomi e andamento da approfondire", "concerns", "present"),
      f("mechanical", "Sintomi meccanici", { requirement: "optional", options: options(["absent", "Assenti all’esame / colloquio"], ["block", "Blocco persistente"], ["catching", "Catching transitorio"], ["pain", "Limitazione dolorosa"], ["unknown", "Non chiarito"]) }),
      detail("mechanicalDetails", "Movimento impedito, insorgenza e andamento", "mechanical", "block", "catching", "pain"),
      f("modifiers", "Condizioni o trattamenti che modificano l’esercizio", { options: options(["absent", "Nessuno identificato"], ["present", "Presenti"], ["unknown", "Da chiarire"]) }),
      detail("modifierDetails", "Condizione / trattamento e conseguenze sul programma", "modifiers", "present"),
      detail("consult", "Consulto: motivo, stato, esito e indicazioni", "screening", "concurrent", "refer"),
    ],
  },
  {
    title: "Protezioni", description: "Separa ciò che è autorizzato da ciò che il paziente riesce a fare.",
    references: "MEN-KU-0034/0035 · MEN-REG-009/012 · Contratto app",
    fields: [
      f("weightBearing", "Carico autorizzato", { options: options(["full", "Carico pieno documentato"], ["tolerance", "Secondo tolleranza, come da indicazione"], ["partial", "Carico parziale"], ["none", "Non carico"], ["unknown", "Non chiarito"]) }),
      detail("loadDetails", "Quantità / unità, condizioni e durata del carico", "weightBearing", "partial", "none", "tolerance"),
      f("allowedRom", "ROM autorizzato", { options: options(["unrestricted", "Nessuna limitazione documentata"], ["limited", "Limitazioni presenti"], ["unknown", "Non chiarito"]) }),
      detail("romLimits", "Arco consentito, con/senza carico, attivo/passivo e durata", "allowedRom", "limited"),
      f("aids", "Tutore e ausili prescritti", { options: options(["absent", "Nessuno documentato"], ["present", "Prescritti"], ["unknown", "Non chiarito"]) }),
      detail("aidDetails", "Tipo, regolazioni e modalità d’uso", "aids", "present"),
      f("restrictions", "Altre restrizioni", { options: presence }),
      detail("restrictionDetails", "Attività limitate e condizioni", "restrictions", "present"),
      f("protectionSource", "Fonte e data delle indicazioni", { type: "textarea" }),
      f("protectionValidity", "Durata o condizioni di revisione delle indicazioni"),
      f("conflicts", "Concordanza delle indicazioni", { options: options(["concordant", "Indicazioni verificate e concordanti"], ["discordant", "Indicazioni discordanti"], ["unknown", "Da verificare"]) }),
      detail("conflictDetails", "Quali indicazioni devono essere chiarite?", "conflicts", "discordant"),
    ],
  },
  {
    title: "Valutazione", description: "Documenta sintomi, capacità attuali e metodo delle misure pertinenti.",
    references: "MEN-KU-0024/0032/0035/0043/0052/0053/0064/0121/0130 · MEN-REG-005/006",
    fields: [
      f("painScale", "Strumento per il dolore", { options: options(["nrs", "NRS 0–10"], ["vas", "VAS in mm (0–100)"], ["description", "Descrizione clinica, senza punteggio"]) }),
      f("painValue", "Valore del dolore", { requirement: "conditional", type: "number", min: 0, when: when("painScale", "nrs", "vas") }),
      f("painContext", "Ancore, sede, contesto e momento del dolore", { type: "textarea", help: "Specifica se riferito a riposo o a un compito. NRS e VAS rimangono distinte." }),
      f("response", "Attività svolta e risposta durante / dopo / fra le sedute", { type: "textarea", help: "Indica quantità, sintomi e andamento del recupero. Non applicare una finestra universale di 24 ore." }),
      ...measureDetails("effusion", "Valutazione del versamento"),
      detail("effusionResult", "Versamento: esito / grado, metodo e provenienza", "effusionStatus", "measured"),
      ...measureDetails("activeRom", "Valutazione del ROM attivo"),
      f("extensionType", "Estensione attiva: tipo di reperto", { requirement: "conditional", options: options(["neutral", "Neutra"], ["deficit", "Deficit di estensione"], ["hyperextension", "Iperestensione"]), when: when("activeRomStatus", "measured") }),
      f("extensionDegrees", "Estensione attiva: gradi di deficit / iperestensione", { requirement: "conditional", type: "number", min: 0, when: when("extensionType", "deficit", "hyperextension") }),
      f("flexionDegrees", "Flessione attiva (gradi)", { requirement: "conditional", type: "number", min: 0, when: when("activeRomStatus", "measured") }),
      detail("romMethod", "ROM attivo: metodo, sintomi e provenienza", "activeRomStatus", "measured"),
      f("passiveStatus", "ROM passivo", { requirement: "optional", options: measurement }),
      detail("passiveResult", "ROM passivo: estensione e flessione in gradi, metodo e sintomi", "passiveStatus", "measured"),
      detail("passiveReason", "ROM passivo: motivo della mancata valutazione", "passiveStatus", "not_measured", "not_applicable", "unknown"),
      ...measureDetails("activation", "Valutazione dell’attivazione del quadricipite"),
      detail("activationResult", "Attivazione: compito, esito, qualità ed eventuale lag misurato", "activationStatus", "measured"),
      ...measureDetails("gait", "Valutazione del cammino"),
      detail("gaitResult", "Cammino: qualità, ausili effettivi e tolleranza", "gaitStatus", "measured"),
      f("strengthStatus", "Forza quantitativa", { requirement: "optional", options: measurement, help: "Condizionale al traguardo: non è un obbligo di test massimale all’ingresso." }),
      detail("strengthResult", "Forza: muscolo, lato, valore / unità, dispositivo, posizione e protocollo", "strengthStatus", "measured"),
      detail("strengthReason", "Forza: motivo della mancata valutazione", "strengthStatus", "not_measured", "not_applicable", "unknown"),
      f("performanceStatus", "Test funzionale", { requirement: "optional", options: measurement }),
      detail("performanceResult", "Test: compito, condizioni, risultato, qualità e risposta", "performanceStatus", "measured"),
      detail("performanceReason", "Test: motivo della mancata valutazione", "performanceStatus", "not_measured", "not_applicable", "unknown"),
      f("promStatus", "Questionario pertinente", { requirement: "optional", options: measurement }),
      detail("promResult", "Questionario: strumento, versione, lingua, domini, punteggi nativi e data", "promStatus", "measured"),
      detail("promReason", "Questionario: motivo della mancata acquisizione", "promStatus", "not_measured", "not_applicable", "unknown"),
      f("irritability", "Sintesi clinica dell’irritabilità", { type: "textarea", help: "Motiva con attività provocanti e risposta; nessun cut-off automatico." }),
      f("observations", "Altre osservazioni", { type: "textarea", requirement: "optional" }),
    ],
  },
  {
    title: "Obiettivi", description: "Concorda un obiettivo concreto e un programma realisticamente eseguibile.",
    references: "MEN-KU-0019/0054/0055/0070/0071/0096/0124 · Addenda Grieve separati, non approvati",
    fields: [
      f("goal", "Attività prioritaria da recuperare"),
      f("baselineGoal", "Cosa riesce a fare oggi e risultato desiderato", { type: "textarea" }),
      f("goalCheck", "Come verificare il raggiungimento dell’obiettivo"),
      f("availability", "Giorni e tempo realistici per seduta"),
      f("equipment", "Attrezzatura e ambiente disponibili", { help: "Indica esplicitamente «nessuna attrezzatura» se pertinente." }),
      f("currentActivity", "Esperienza ed esercizio attualmente svolto", { type: "textarea", help: "Registra il lavoro reale, oppure l’assenza di attività attuale." }),
      f("support", "Supporto, autonomia e difficoltà pratiche", { type: "textarea" }),
      f("understanding", "Comprensione ed esecuzione osservata", { type: "textarea", help: "Se ancora da verificare, indicalo: consegnare una scheda non dimostra l’apprendimento." }),
      f("goalContext", "Contesto dell’obiettivo", { options: options(["daily", "Vita quotidiana"], ["work", "Lavoro"], ["sport", "Sport"], ["mixed", "Più contesti"]) }),
      detail("demands", "Richieste del lavoro / sport, livello, volume e adattamenti", "goalContext", "work", "sport", "mixed"),
      f("expectations", "Timori, aspettative e preferenze", { requirement: "optional", type: "textarea" }),
      f("reviewPlan", "Modalità e momento della rivalutazione", { type: "textarea" }),
    ],
  },
];

export function isVisible(field: Field, values: Values): boolean {
  return !field.when || field.when.values.includes(values[field.when.field] ?? "");
}
export function visibleFields(values: Values) {
  return sections.flatMap((section, sectionIndex) => section.fields.filter(field => isVisible(field, values)).map(field => ({ ...field, sectionIndex })));
}
export function updateValue(values: Values, id: string, value: string): Values {
  const next = { ...values, [id]: value };
  if (id === "painScale" && value !== values.painScale) delete next.painValue;
  // Rimuovi i dati dei rami nascosti, anche quando una dipendenza è annidata.
  for (let pass = 0; pass < 3; pass++) {
    for (const section of sections) for (const field of section.fields) {
      if (!isVisible(field, next)) delete next[field.id];
    }
  }
  return next;
}
export type Issue = { field: string; sectionIndex: number; message: string; kind: "missing" | "review" | "invalid" };
export function checkValues(values: Values): Issue[] {
  const issues: Issue[] = [];
  for (const field of visibleFields(values)) {
    const value = values[field.id]?.trim();
    if (!value) {
      if (field.requirement !== "optional") issues.push({ field: field.id, sectionIndex: field.sectionIndex, message: `${field.label}: da compilare.`, kind: "missing" });
      continue;
    }
    if (field.options && !field.options.some(([key]) => key === value)) {
      issues.push({ field: field.id, sectionIndex: field.sectionIndex, message: `${field.label}: selezione non valida.`, kind: "invalid" });
      continue;
    }
    if (["unknown", "not_measured", "not_applicable", "not_assessed", "discordant", "incomplete"].includes(value) && field.requirement !== "optional") {
      issues.push({ field: field.id, sectionIndex: field.sectionIndex, message: `${field.label}: richiede revisione; non equivale a un criterio soddisfatto.`, kind: "review" });
    }
    if (field.type === "number") {
      const number = Number(value);
      const max = field.id === "painValue" ? (values.painScale === "nrs" ? 10 : 100) : field.max;
      if (!Number.isFinite(number) || (field.min !== undefined && number < field.min) || (max !== undefined && number > max)) {
        issues.push({ field: field.id, sectionIndex: field.sectionIndex, message: `${field.label}: controlla valore e unità.`, kind: "invalid" });
      }
    }
    if (field.type === "date" && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value)) {
      issues.push({ field: field.id, sectionIndex: field.sectionIndex, message: `${field.label}: data non valida.`, kind: "invalid" });
    }
  }
  const review = (field: string, sectionIndex: number, message: string) => issues.push({ field, sectionIndex, message, kind: "review" });
  if (values.operationDate && values.assessmentDate && values.operationDate > values.assessmentDate) review("operationDate", 0, "La data dell’intervento è successiva alla valutazione: verifica le date.");
  if (values.associated === "present") review("associated", 0, "Procedure associate: l’applicabilità del percorso APM isolata deve essere riesaminata.");
  if (values.procedureSource === "reported") review("procedureSource", 0, "Intervento riferito: verificare la documentazione per confermare il percorso.");
  if (values.screening === "refer" || values.screening === "concurrent") review("screening", 1, "Sono necessarie le indicazioni del consulto prima delle proposte che ne dipendono.");
  if (values.concerns === "present") review("concerns", 1, "Elementi da approfondire: revisione del clinico necessaria.");
  return issues;
}

export type Snapshot = { schema: "apm-intake-v1"; savedAt: string; author: string; values: Values };
export function readSnapshot(raw: string | null): Snapshot | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data.schema !== "apm-intake-v1" || typeof data.savedAt !== "string" || Number.isNaN(Date.parse(data.savedAt)) || typeof data.author !== "string" || !data.values || typeof data.values !== "object" || Array.isArray(data.values)) return null;
    const values: Values = {};
    for (const { id } of sections.flatMap(section => section.fields)) {
      if (typeof data.values[id] === "string") values[id] = data.values[id].slice(0, 4000);
    }
    return { schema: data.schema, savedAt: data.savedAt, author: data.author.slice(0, 160), values: updateValue(values, "assessmentDate", values.assessmentDate ?? "") };
  } catch { return null; }
}

export function displayValue(field: Field, value: string) {
  return field.options?.find(([key]) => key === value)?.[1] ?? value;
}
