"use client";

import { useId, useRef, useState } from "react";
import { ClipboardList, FileCheck2, ArrowRight, ShieldCheck, Info } from "lucide-react";
import { Modal } from "../plans/library";
import { checkValues, displayValue, isVisible, readSnapshot, sections, updateValue, visibleFields, type Field, type Snapshot, type Values } from "./meniscus-model";
import s from "./meniscus.module.css";

const requirements = { required: "Obbligatorio", conditional: "Condizionale", optional: "Facoltativo" };

export function MeniscusAssessment({ studio, card, patientName, clinicianName, userScope, archived = false }: {
  studio: string;
  card: string;
  patientName: string;
  clinicianName: string;
  userScope: string;
  archived?: boolean;
}) {
  const [values, setValues] = useState<Values>({});
  const [baseline, setBaseline] = useState<Values>({});
  const [saved, setSaved] = useState<Snapshot | null>(null);
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const prefix = useId();
  const storageKey = `rehab:assessment-prototype:v1:${userScope}:${studio}:${card}`;
  const issues = checkValues(values);
  const fields = visibleFields(values);
  const required = fields.filter(field => field.requirement !== "optional");
  const answered = required.filter(field => values[field.id]?.trim()).length;
  const missing = issues.filter(issue => issue.kind === "missing");
  const review = issues.filter(issue => issue.kind !== "missing");

  function navigate(next: number, field?: string) {
    setStep(next);
    requestAnimationFrame(() => {
      const target = field ? document.getElementById(prefix + field) : heading.current;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  function renderField(field: Field) {
    const id = prefix + field.id;
    const fieldIssues = checked ? issues.filter(issue => issue.field === field.id) : [];
    const invalid = fieldIssues.some(issue => issue.kind === "missing" || issue.kind === "invalid");
    const props = {
      id,
      name: field.id,
      value: values[field.id] ?? "",
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValues(current => updateValue(current, field.id, event.target.value)),
      "aria-required": field.requirement !== "optional",
      "aria-invalid": invalid || undefined,
      "aria-describedby": [field.help ? id + "-help" : "", fieldIssues.length ? id + "-issues" : ""].filter(Boolean).join(" ") || undefined,
    };
    return (
      <div className={`${s.field} ${field.type === "textarea" ? s.full : ""}`} key={field.id}>
        <label htmlFor={id}>
          {field.label}
          <span className={`${s.requirement} ${s[field.requirement]}`}>{requirements[field.requirement]}</span>
        </label>
        {field.options ? (
          <select {...props}><option value="">Seleziona…</option>{field.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        ) : field.type === "textarea" ? (
          <textarea {...props} rows={3} maxLength={4000} />
        ) : (
          <input {...props} type={field.type ?? "text"} min={field.min} max={field.id === "painValue" ? (values.painScale === "nrs" ? 10 : 100) : field.max} step={field.type === "number" ? "any" : undefined} maxLength={field.type === "text" || !field.type ? 4000 : undefined} />
        )}
        {field.help && <small id={id + "-help"} className={s.help}>{field.help}</small>}
        {fieldIssues.length > 0 && <div id={id + "-issues"} className={s.fieldIssue}>{fieldIssues.map((issue, index) => <p key={index}>{issue.message}</p>)}</div>}
      </div>
    );
  }

  function summary() {
    return (
      <div className={s.summary}>
        <div className={s.metrics}>
          <div><strong>{answered}<span> / {required.length}</span></strong><span>campi richiesti compilati</span></div>
          <div><strong>{missing.length}</strong><span>campi da completare</span></div>
          <div><strong>{review.length}</strong><span>elementi da verificare</span></div>
        </div>
        <p className={s.help}>La completezza descrive la compilazione. Non dimostra appropriatezza, guarigione o idoneità alla progressione.</p>
        {issues.length ? (
          <div className={s.issueBox}>
            <h4>Dati mancanti e verifiche</h4>
            <ul>{issues.map((issue, index) => <li key={index}><button type="button" onClick={() => navigate(issue.sectionIndex, issue.field)}>{issue.message}<ArrowRight size={16} aria-hidden="true" /></button></li>)}</ul>
          </div>
        ) : <p className={s.callout}>I campi previsti sono compilati. La revisione clinica e l’approvazione delle regole restano necessarie.</p>}
        <div className={s.callout}><ShieldCheck size={21} aria-hidden="true" /><div><strong>Generazione del programma non attiva</strong><p>Questa prova verifica raccolta e completezza dei dati. Non applica regole cliniche e non crea o pubblica piani.</p></div></div>
        <details className={s.answers}>
          <summary>Rileggi tutte le risposte</summary>
          {sections.map(section => <div key={section.title}><h4>{section.title}</h4><dl>{section.fields.filter(field => isVisible(field, values)).map(field => <div key={field.id}><dt>{field.label}</dt><dd>{values[field.id]?.trim() ? displayValue(field, values[field.id]) : "Non compilato"}</dd></div>)}</dl></div>)}
        </details>
      </div>
    );
  }

  return (
    <section className={s.card} aria-label="Valutazione meniscale di prova">
      <div className={s.cardHeader}>
        <span className={s.icon}><ClipboardList size={25} aria-hidden="true" /></span>
        <div><p className={s.eyebrow}>Valutazione del fisioterapista</p><h2>Meniscectomia parziale</h2><p>Una raccolta guidata, dall’intervento agli obiettivi del paziente.</p></div>
        <span className={s.badge}>Prototipo · bozza</span>
      </div>
      <div className={s.callout}><Info size={20} aria-hidden="true" /><p>Usa dati fittizi. La bozza resta solo in questa scheda del browser, fino alla chiusura della sessione; non viene salvata nella cartella clinica né mostrata al paziente.</p></div>
      {notice && <p role="status" className={s.notice}>{notice}</p>}
      <div className={s.launch}>
        <p><strong>6 passaggi</strong> · Obbligatori, condizionali e facoltativi sempre riconoscibili.</p>
        {!archived && <Modal
          label={saved ? "Modifica bozza di prova" : "Apri valutazione meniscale"}
          title="Valutazione meniscale · prova"
          primary
          accept="Salva bozza"
          draftOnly
          dialogClassName={s.dialog}
          context={`${patientName} · Scheda ${card.slice(0, 8)} · Prototipo v1`}
          reset={() => {
            let snapshot: Snapshot | null = saved;
            try {
              const raw = sessionStorage.getItem(storageKey);
              snapshot = readSnapshot(raw);
              setNotice(raw && !snapshot ? "La bozza di prova non è leggibile. Nessun dato clinico è stato modificato." : "");
            } catch { setNotice("Memoria di sessione non disponibile: puoi compilare, ma il salvataggio potrebbe non riuscire."); }
            const initial = snapshot?.values ?? { assessmentDate: new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }) };
            setValues(initial); setBaseline(initial); setSaved(snapshot); setStep(0); setChecked(false);
          }}
          isDirty={() => JSON.stringify(values) !== JSON.stringify(baseline)}
          onSave={async () => {
            const snapshot: Snapshot = { schema: "apm-intake-v1", savedAt: new Date().toISOString(), author: clinicianName, values };
            try { sessionStorage.setItem(storageKey, JSON.stringify(snapshot)); }
            catch { return "Bozza non salvata: memoria di sessione non disponibile. I dati restano nel modulo; non chiuderlo."; }
            setSaved(snapshot); setBaseline(values); setNotice("Bozza di prova salvata nella sessione del browser. Nessun piano generato.");
            return "";
          }}
        >
          <div className={s.patientStrip}>
            <div><span>Paziente</span><strong>{patientName}</strong></div>
            <div><span>Professionista</span><strong>{clinicianName}</strong></div>
            <div><span>Percorso della prova</span><strong>Meniscectomia parziale isolata</strong></div>
          </div>
          <p className={s.legend}>Obbligatorio: dato di base · Condizionale: richiesto dalla risposta precedente · Facoltativo: approfondimento. Puoi salvare una bozza incompleta.</p>
          <nav className={s.steps} aria-label="Passaggi della valutazione">
            {[...sections.map(section => section.title), "Riepilogo"].map((title, index) => <button key={title} type="button" aria-current={step === index ? "step" : undefined} onClick={() => navigate(index)}><span>{index + 1}</span>{title}</button>)}
          </nav>
          <div className={s.sectionHeading}>
            <p className={s.eyebrow}>Passaggio {step + 1} di 6</p>
            <h3 ref={heading} tabIndex={-1}>{step < sections.length ? sections[step].title : "Riepilogo della valutazione"}</h3>
            <p>{step < sections.length ? sections[step].description : "Controlla ciò che hai documentato e ciò che richiede ancora attenzione."}</p>
          </div>
          {step < sections.length ? <>
            <div className={s.fields}>{sections[step].fields.filter(field => isVisible(field, values)).map(renderField)}</div>
          </> : summary()}
          <div className={s.navigation}>
            <button type="button" className="button" disabled={step === 0} onClick={() => navigate(step - 1)}>Indietro</button>
            <button type="button" className="button" onClick={() => { setChecked(true); navigate(5); }}><FileCheck2 size={18} aria-hidden="true" />Verifica completezza</button>
            {step < 5 && <button type="button" className="button primary" onClick={() => navigate(step + 1)}>Avanti<ArrowRight size={18} aria-hidden="true" /></button>}
          </div>
        </Modal>}
      </div>
      {archived && <p>Scheda archiviata: la compilazione della prova è disabilitata.</p>}
      {saved && <details className={s.answers}>
        <summary>Bozza di prova salvata · {new Date(saved.savedAt).toLocaleString("it-IT")}</summary>
        <p>{saved.author} · Versione del modulo: apm-intake-v1 · Non pubblicata</p>
        <dl>{visibleFields(saved.values).filter(field => saved.values[field.id]?.trim()).map(field => <div key={field.id}><dt>{field.label}</dt><dd>{displayValue(field, saved.values[field.id])}</dd></div>)}</dl>
      </details>}
    </section>
  );
}
