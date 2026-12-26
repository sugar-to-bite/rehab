"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, Ellipsis, Plus } from "lucide-react";
import { saveProfile, selectProfile, type Profile } from "./demo";
import s from "./demo.module.css";

export function DemoLogin({slug,initial,children}:{slug:string;initial:Profile[];children:ReactNode}) {
  const login = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [profiles,setProfiles] = useState(initial);
  const [selected,setSelected] = useState("");
  const [edit,setEdit] = useState<Profile>();
  const [editing,setEditing] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");

  function fill(email:string,password:string,id:string) {
    const form = login.current!.querySelector("form")!;
    form.querySelector<HTMLInputElement>("[name=email]")!.value = email;
    form.querySelector<HTMLInputElement>("[name=password]")!.value = password;
    setSelected(id);
    if (id) form.querySelector("button")?.focus();
  }

  async function choose(id:string) {
    setBusy(true);
    setError("");
    try {
      const row = await selectProfile(slug,id);
      if (!row) throw Error();
      fill(row.email,row.password,id);
    } catch { setError("Profilo non disponibile. Ricarica la pagina."); }
    finally { setBusy(false); }
  }

  function open(row?:Profile) {
    setError("");
    setEdit(row); setEditing(true);
    dialog.current!.showModal();
  }

  async function save(data:FormData|null) {
    setBusy(true);
    setError("");
    try {
      const rows = await saveProfile(slug,edit?.id ?? "",data);
      if (!rows) return setError("Verifica i dati e che l’email non sia già in elenco.");
      setProfiles(rows);
      if (edit?.id === selected) fill("","","");
      dialog.current!.close();
    } catch { setError("Salvataggio locale non riuscito."); }
    finally { setBusy(false); }
  }

  return <div className={s.layout}>
    <div className={s.login} ref={login} onInput={()=>setSelected("")}>
      <h2>Accedi</h2>{children}
    </div>
    <aside className={s.profiles}>
      <div className={s.head}><h2>Profili demo</h2>
        <button disabled={busy} onClick={()=>open()}><Plus size={17}/> Aggiungi</button>
      </div>
      <small>Solo in locale · Seleziona un profilo, poi premi Accedi.</small>
      {error && !editing && <p role="alert">{error}</p>}
      <div className={s.list}>
        {profiles.map(row=><div key={row.id} className={s.card} data-active={selected===row.id}>
          <button disabled={busy} aria-pressed={selected===row.id} onClick={()=>choose(row.id)}>
            <span className={s.avatar} data-role={row.role} aria-hidden>{row.name.split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()}</span>
            <span>{row.name}<small>{row.role}</small></span>
            {selected===row.id && <Check size={18} aria-hidden/>}
          </button>
          <button disabled={busy} aria-label={"Gestisci "+row.name} onClick={()=>open(row)}><Ellipsis size={19}/></button>
        </div>)}
      </div>
    </aside>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="profile-title" onClose={()=>{setEditing(false);setError("");}}>
      <form key={editing ? edit?.id ?? "new" : "closed"} onSubmit={e=>{e.preventDefault(); void save(new FormData(e.currentTarget));}}>
        <h2 id="profile-title">{edit ? "Modifica" : "Aggiungi"} profilo demo</h2>
        <small>Solo account fittizi. Le credenziali sono salvate in chiaro su questo PC. Il ruolo è solo un’etichetta.</small>
        <label className="field">Nome<input name="name" required maxLength={80} defaultValue={edit?.name}/></label>
        <label className="field">Ruolo<input name="role" required maxLength={50} defaultValue={edit?.role}/></label>
        <label className="field">Email demo (@example.test)<input type="email" name="address" pattern=".+@example\.test" required defaultValue={edit?.email}/></label>
        <label className="field">Password {edit && "(lascia vuota per mantenerla)"}<input name="secret" type="password" autoComplete="new-password" maxLength={512} required={!edit}/></label>
        {error && <p role="alert">{error}</p>}
        <div className={s.head}>
          {edit && <button type="button" className={s.remove} disabled={busy} onClick={()=>{if(window.confirm("Eliminare la card di "+edit.name+"? L’account resta attivo.")) void save(null);}}>Elimina</button>}
          <button type="button" onClick={()=>dialog.current?.close()}>Annulla</button>
          <button className="button primary" disabled={busy}>Salva</button>
        </div>
      </form>
    </dialog>
  </div>;
}
