"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Modal } from "../plans/library";
import { officeAction } from "./reception-actions";
import s from "./directory.module.css";

type Patient = {
  id:string; version:string; name:string; email:string;
  therapist:string|null; contact:string|null; suspended:boolean;
  active:boolean; expires:string|null; retry_at:string|null; archived:boolean;
};
export type ReceptionData = {
  metrics:{active:number;ending:number};
  therapists:{id:string;email:string}[];
  cards:Patient[];
};
const labels = {
  reactivate:"Riattiva paziente",
  create:"Nuovo paziente", edit:"Modifica anagrafica", assign:"Assegna",
  invite:"Invita via email", renew:"Reinvia invito", cancel:"Revoca invito",
};
const messages = {
  reactivate:"Nuovo percorso aperto",
  create:"Anagrafica creata", edit:"Anagrafica aggiornata", assign:"Assegnazione aggiornata",
  invite:"Invito inviato", renew:"Nuovo invito inviato", cancel:"Invito revocato",
};
function status(p:Patient,now:number) {
  if (p.archived) return "Archiviato";
  if (p.suspended) return "Da riassegnare";
  if (!p.therapist) return "Da assegnare";
  if (p.active) return "Attivo";
  if (p.expires && Date.parse(p.expires)<=now) return "Invito scaduto";
  return p.expires ? "Invitato" : "Da invitare";
}

function searchable(text:string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").trim();
}

function matches(p:Patient,query:string) {
  const text = searchable(p.name+" "+p.email);
  return searchable(query).split(/\s+/).every(word => text.includes(word));
}

function PatientForm({patient,studio,clinic,cards,onSaved}:{
  patient?:Patient; studio:string; clinic:string; cards:Patient[];
  onSaved:(name:string,email:string)=>void;
}) {
  const id = useId();
  const name = useRef<HTMLInputElement>(null);
  const email = useRef<HTMLInputElement>(null);
  const [issue,setIssue] = useState<{field:"name"|"email";message:string}|null>(null);
  const op = patient ? "edit" : "create";
  const locked = !!(patient?.active || patient?.expires);
  function invalid(field:"name"|"email",message:string) {
    setIssue({field,message});
    return false;
  }
  function validate() {
    const person = name.current!.value.trim().replace(/\s+/g," ");
    const address = email.current!.value.trim().toLowerCase();
    if (!person) return invalid("name","Inserisci il nome e il cognome.");
    if (!/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@example\.test$/.test(address) ||
        address.indexOf("@")>64)
      return invalid("email","Usa un indirizzo valido, ad esempio nome.cognome@example.test.");
    name.current!.value = person;
    email.current!.value = address;
    if (cards.some(card => card.id!==patient?.id && card.email===address))
      return invalid("email","Indirizzo già in uso nella clinica. Cerca l’anagrafica esistente.");
    setIssue(null);
    return true;
  }
  return <Modal label={labels[op]} title={labels[op]} primary={!patient}
    context={patient ? clinic+" · "+patient.name : clinic}
    accept={patient ? "Salva modifiche" : "Registra paziente"}
    reset={()=>setIssue(null)} validate={validate}
    onSave={async form=>{
      const error = await officeAction(studio,op,patient ? {id:patient.id,version:patient.version} : null,form);
      if (!error) onSaved(String(form.get("name")),String(form.get("email")));
      return error;
    }}>
    <label>Nome e cognome
      <input ref={name} name="name" required maxLength={100} defaultValue={patient?.name}
        aria-invalid={issue?.field==="name"} aria-describedby={issue?.field==="name"?id:undefined}
        onChange={()=>setIssue(null)} />
    </label>
    <label>Email
      <input ref={email} type="email" name="email" required maxLength={254}
        defaultValue={patient?.email} readOnly={locked} aria-invalid={issue?.field==="email"}
        aria-describedby={issue?.field==="email"?id:undefined} onChange={()=>setIssue(null)} />
    </label>
    {issue && <p id={id} role="alert">{issue.message}</p>}
    <p>{patient?.active ? "L’email è collegata all’account attivo." : patient?.expires
      ? "Revoca l’invito prima di modificare l’email." : "Per la prova locale usa un indirizzo @example.test."}</p>
    {!patient && <p>Il paziente resterà in attesa. Potrai assegnarlo e invitarlo dall’elenco.</p>}
  </Modal>;
}

export function Reception({studio,clinic,data,now}:{
  studio:string; clinic:string; data:ReceptionData; now:number;
}) {
  const [query,search] = useState("");
  const [filter,select] = useState("Tutti");
  const [notice,tell] = useState("");
  const [tick,setTick] = useState(now);
  const current = Math.max(now,tick);
  const waiting = data.cards.some(p=>!p.active && p.retry_at && Date.parse(p.retry_at)>current);
  const expires = data.cards.reduce((next,p)=>{
    const time = p.expires ? Date.parse(p.expires) : 0;
    return time>current ? Math.min(next,time) : next;
  },Infinity);
  useEffect(()=>{
    if (!waiting && !Number.isFinite(expires)) return;
    const timer = window.setTimeout(()=>setTick(Date.now()),
      waiting ? 1000 : Math.max(50,expires-Date.now()));
    return ()=>window.clearTimeout(timer);
  },[waiting,expires,tick]);
  const visible = data.cards.filter(p => (filter==="Tutti" || status(p,current)===filter) && matches(p,query));
  function clearFilters() { search(""); select("Tutti"); }

  function action(op:keyof typeof labels,p?:Patient) {
    if (op==="create" || op==="edit") return <PatientForm key={p?.version ?? "create"}
      patient={p} studio={studio} clinic={clinic} cards={data.cards} onSaved={(name,email)=>{
        tell(messages[op]+" · "+email);
        if (!p) clearFilters();
        else if (!matches({...p,name,email},query)) search(email);
      }} />;
    const label = op==="assign" && p?.therapist ? "Riassegna" : labels[op];
    if ((op==="invite" || op==="renew") && p?.retry_at && Date.parse(p.retry_at)>current)
      return <button type="button" className="button" disabled>
        {label} tra {Math.ceil((Date.parse(p.retry_at)-current)/1000)} s
      </button>;
    const options = data.therapists.filter(t => op==="reactivate" || t.id!==p?.therapist);
    if ((op==="assign" || op==="reactivate") && !options.length)
      return <p>Nessun altro fisioterapista disponibile. Contatta l’amministratore.</p>;
    return <Modal label={label} title={label} destructive={op==="cancel"}
      context={p ? p.name+" · "+p.email : clinic}
      accept={label}
      onSave={async form => {
        const error = await officeAction(studio,op,p ? {id:p.id,version:p.version} : null,form);
        if (!error) {
          if (op==="reactivate") select("Tutti");
          const recipient = options.find(t => t.id===form.get("therapist"));
          const delivery = op==="invite" || op==="renew" ? ". Ricezione da verificare con il paziente." : "";
          tell(messages[op]+" · "+p?.email+(recipient ? " → "+recipient.email : "")+delivery);
        }
        return error;
      }}>
      {(op==="assign" || op==="reactivate") && <>
        <label>Fisioterapista<select name="therapist" required defaultValue="">
          <option value="" disabled>Seleziona un fisioterapista</option>
          {options.map(t => <option key={t.id} value={t.id}>{t.email}</option>)}
        </select></label>
        {op==="reactivate"
          ? <p>Aprirai un nuovo percorso sulla stessa scheda. I piani conclusi resteranno nello storico. Solo il fisioterapista scelto seguirà il paziente.</p>
          : p?.contact
          ? <p>{p.contact} perderà l’accesso derivante dall’assegnazione. Il nuovo fisioterapista riceverà un avviso di revisione. Scheda, piano e storico resteranno invariati.</p>
          : <p>Il fisioterapista vedrà la nuova assegnazione nella sua area.</p>}
      </>}
      {(op==="invite" || op==="renew") && <p>{op==="renew" && "Il codice precedente non sarà più valido. "}
        Invieremo via email un codice monouso valido per 10 minuti. Attendi 60 secondi tra gli invii.</p>}
      {op==="cancel" && <p>Il codice non sarà più utilizzabile. L’assegnazione resterà invariata.</p>}
    </Modal>;
  }
  return <div className={s.directory}>
    <div className={s.row}><h2>Anagrafiche pazienti</h2>{action("create")}</div>
    <div className={s.tools}>
      <label className="field">Cerca paziente<input type="search" value={query} placeholder="Nome o email"
        onChange={event=>search(event.target.value)} /></label>
      <label className="field">Stato<select value={filter} onChange={event=>select(event.target.value)}>
        {["Tutti","Da assegnare","Da riassegnare","Da invitare","Invitato","Invito scaduto","Attivo","Archiviato"].map(v=>
          <option key={v}>{v}</option>)}
      </select></label>
    </div>
    {(query || filter!=="Tutti") && <div className={s.row}>
      <span aria-live="polite">Risultati · {visible.length}</span>
      <button className="button ghost" type="button" onClick={clearFilters}>Azzera filtri</button>
    </div>}
    {notice && <p role="status">{notice}</p>}
    {!visible.length && <p>{data.cards.length ? "Nessun risultato. Modifica i filtri." : "Registra il primo paziente per assegnarlo a un fisioterapista."}</p>}
    {visible.map(p=><article className={s.card} key={p.id} aria-label={p.name}>
      <div className={s.row}>
        <div><h3>{p.name}</h3><p>{p.email}</p></div>
        <span className={"pill "+(p.archived ? "" : p.suspended || status(p,current)==="Invito scaduto" ? "amber" : p.active ? "green" : "")}>{status(p,current)}</span>
      </div>
      {p.contact && <p>Fisioterapista · {p.contact}{p.suspended && " (sospeso)"}</p>}
      {p.expires && <p>Scadenza invito · {new Date(p.expires).toLocaleString("it-IT",{timeZone:"Europe/Rome"})} (Roma)</p>}
      {p.archived ? action("reactivate",p) : <div className={s.actions}>
        {action("edit",p)}{action("assign",p)}
        {!p.active && p.therapist && !p.suspended && action(p.expires ? "renew" : "invite",p)}
        {p.expires && action("cancel",p)}
      </div>}
    </article>)}
  </div>;
}
