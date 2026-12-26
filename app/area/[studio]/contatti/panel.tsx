"use client";

import {useState,useTransition} from "react";
import {Clock,Globe,Mail,MapPin,MessageCircle,Phone,ArrowUpRight} from "lucide-react";
import {saveContacts} from "./actions";
import {fields,keys,type Contacts,type Field} from "./fields";
import s from "./contacts.module.css";

const icons={address:MapPin,phone:Phone,whatsapp:MessageCircle,email:Mail,website:Globe,hours:Clock};

function destination(key:Field,value:string) {
  switch(key) {
    case "address": return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(value);
    case "phone": return "tel:"+value;
    case "whatsapp": return "https://wa.me/"+value.slice(1);
    case "email": return "mailto:"+value;
    case "website": return value;
    case "hours": return null;
  }
}

export function ContactPanel({studio,contacts,admin}:{studio:string;contacts:Contacts;admin:boolean}) {
  const [draft,edit]=useState<Contacts|null>(null);
  const [busy,start]=useTransition();
  const [error,warn]=useState("");
  const [saved,confirmSave]=useState(false);
  const available=keys.filter(key=>contacts[key]);
  return <>
    <div className={s.row}>
      <h1>Contatti</h1>
      {admin && !draft && <button className="button" onClick={()=>{edit(contacts);confirmSave(false)}}>Modifica</button>}
    </div>
    {admin && draft ? <form onSubmit={event=>{
      event.preventDefault();
      if (busy) return;
      const form=new FormData(event.currentTarget);
      start(async()=>{
        const message=await saveContacts(studio,draft.revision,form);
        warn(message);
        if (!message) {edit(null);confirmSave(true)}
      });
    }}>
      <p>Le modifiche saranno visibili a tutta la clinica. Lascia vuoti i recapiti da nascondere.</p>
      <div className={s.fields}>
        {keys.map(key=><div className="field" key={key}>
          <label htmlFor={"contact-"+key}>{fields[key].label}</label>
          {key==="hours" ? <textarea id={"contact-"+key} name={key} rows={4} defaultValue={draft[key]??""}
            maxLength={fields[key].max} disabled={busy}/>
            : <input id={"contact-"+key} name={key} type={key==="website"?"url":key==="email"?"email":key==="address"?"text":"tel"}
              defaultValue={draft[key]??""} maxLength={fields[key].max} disabled={busy}
              placeholder={key==="website"?"https://clinica.example.test":key==="phone"||key==="whatsapp"?"+39 …":undefined}/>}
        </div>)}
      </div>
      {error && <p role="alert">{error}</p>}
      <div className={s.actions}>
        <button type="button" className="button ghost" disabled={busy} onClick={()=>{warn("");edit(null)}}>Annulla</button>
        <button className="button primary" disabled={busy} aria-busy={busy}>{busy?"Salvataggio…":"Salva contatti"}</button>
      </div>
    </form> : <>
      {saved && <p role="status">Contatti aggiornati.</p>}
      {!available.length ? <p>La clinica non ha ancora inserito i recapiti.</p> : <>
        {available.some(key=>key!=="hours") && <p>I collegamenti aprono app o servizi esterni. Recapiti dimostrativi.</p>}
        <div className={s.list}>
          {available.map(key=>{
            const value=contacts[key]!;
            const href=destination(key,value);
            const Icon=icons[key];
            const body=<><Icon size={20} aria-hidden="true"/><div><strong>{fields[key].label}</strong>
              <p>{value}</p>{key==="address" && <span>Apri in Google Maps</span>}</div></>;
            return href ? <a key={key} href={href} target={href.startsWith("https:")?"_blank":undefined}
              rel="noopener noreferrer" className={s.item}>{body}<ArrowUpRight size={18} aria-label="Servizio esterno"/></a>
              : <div key={key} className={s.item}>{body}</div>;
          })}
        </div>
      </>}
    </>}
  </>;
}
