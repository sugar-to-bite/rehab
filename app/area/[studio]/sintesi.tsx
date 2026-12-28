import Link, { Submit } from "../feedback";
import { logout } from "../actions";
import { date, Dose, Today, type Version } from "../plans/program";
import { Progress, Journey, type Publication } from "./patient-journey";
import { Sessions, type Session } from "../plans/sessions";
import s from "./sintesi.module.css";
import { ClinicBrand, clinicStyle, type ClinicIdentity } from "../clinic-brand";

const paths = {
  mail: "M2 5h20v14H2z M2 6l10 7L22 6",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  people: "M15 21v-2a6 6 0 0 0-12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 4 0 7 M17 14q5 1 5 7",
  chart: "M4 20V9 M12 20V4 M20 20v-7",
  calendar: "M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M8 15h2 M14 15h2",
  today: "M3 11l9-8 9 8v10H3z M9 21v-7h6v7",
  path: "M6 20h11a4 4 0 0 0 0-8H7a4 4 0 0 1 0-8h11 M15 1l3 3-3 3",
  team: "M4 8h16a2 2 0 0 1 2 2v10H2V10a2 2 0 0 1 2-2 M8 8V4h8v4 M9 14h6m-3-3v6",
};

function Icon({name}: {name:keyof typeof paths}) {
  return <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}

function Exit() {
  return <form action={logout}><Submit className="button ghost" waiting="Uscita…">Esci</Submit></form>;
}

const signature = <small className={s.signature}>Powered by <b>RE.HAB</b></small>;

export function StaffHome({clinic,studio,admin,therapist,patientsView,office,metrics,children}: {
  patientsView:boolean;
  clinic:ClinicIdentity; studio:string; admin:boolean; therapist:boolean; office:boolean;
  metrics:[string, number][]; children:React.ReactNode;
}) {
  const home="/area/"+studio;
  return <div className={s.desk} style={clinicStyle(clinic.slug)}>
    <div className={s.rail}>
      <ClinicBrand clinic={clinic}/>
      <nav aria-label="Area clinica">
        {therapist && !admin ? <>
          <Link href={home} aria-current={!patientsView?"page":undefined} className={!patientsView?s.overview:undefined}><Icon name="grid"/>Attività</Link>
          <Link href={home+"?vista=pazienti"} aria-current={patientsView?"page":undefined} className={patientsView?s.overview:undefined}><Icon name="people"/>Pazienti</Link>
        </> : <a href="#panoramica" className={s.overview}><Icon name="grid"/>Panoramica</a>}
        {office && <a href="#anagrafiche"><Icon name="people"/>Anagrafiche</a>}
        {admin && <a href="#pazienti"><Icon name="people"/>Pazienti</a>}
        {admin && <Link href={home+"/amministrazione"}><Icon name="team"/>Amministrazione</Link>}
        {therapist && <>
          <Link href={home+"/modelli"}><Icon name="calendar"/>Modelli personali</Link>
          <Link href={home+"/esercizi"}><Icon name="path"/>Libreria esercizi</Link>
        </>}
        <Link href={home+"/contatti"}><Icon name="mail"/>Contatti</Link>
      </nav>
      <Exit/>{signature}
    </div>
    <div className={s.content} id="panoramica" tabIndex={-1}>
      <div><p className="eyebrow">{[admin && "Amministratore",therapist && "Fisioterapista",office && "Segreteria"].filter(Boolean).join(" · ")}</p>
        <h1>{patientsView ? "Pazienti" : therapist && !admin ? "Attività" : office && !admin ? "Accoglienza" : "Panoramica"}</h1></div>
      {metrics.length>0 && <dl className={s.stats}>{metrics.map(([label,value])=>
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {children}
    </div>
  </div>;
}

const tabs=[
  ["oggi","Oggi","today"],["calendario","Prossime sedute","calendar"],
  ["progressi","Progressi","chart"],["percorso","Percorso","path"],
] as const;

function Upcoming({version,today}:{version:Version;today:string}) {
  const offset=(Date.parse(today)-Date.parse(version.starts))/86400000;
  const days=[...new Set(version.items.flatMap(item=>item.days))]
    .filter(day=>day>offset && day<version.weeks*7).sort((a,b)=>a-b);
  if (!days.length) return <div><h2>Nessuna seduta futura</h2>
    <p>Il calendario pubblicato non prevede altre sedute dopo oggi.</p></div>;
  return <section className={s.upcoming} aria-label="Calendario delle prossime sedute">
    {days.map((day,index)=>{
      const items=version.items.filter(item=>item.days.includes(day));
      return <details key={day} open={index===0}>
        <summary>{date(version.starts,day)} · {items.length} {items.length===1?"esercizio":"esercizi"}</summary>
        {items.map((item,i)=><div key={i}><span>{item.name}</span><Dose item={item}/></div>)}
      </details>;
    })}
  </section>;
}

export function PatientHome({clinic,studio,user,today,view,plans,records,profile,journey}: {
  journey:Publication[]|null;
  profile:{name:string;email:string;archived:boolean}|null;
  clinic:ClinicIdentity; studio:string; user:string; today:string; view?:string;
  plans:{data:{id:string;current:Version|null}[]|null;error:unknown};
  records:{data:Session[]|null;error:unknown};
}) {
  const [key,title]=view==="profilo" ? ["profilo","Profilo"] : tabs.find(([id])=>id===view) ?? tabs[0];
  const plan=plans.data?.[0];
  const v=plan?.current?.published ? plan.current : null;
  const history=key==="oggi" ? (records.data ?? []).filter(row=>row.day===today && row.plan===plan?.id) : records.data ?? [];
  const home="/area/"+studio;
  return <div className={s.patient} style={clinicStyle(clinic.slug)}>
    <div className={s.head}><ClinicBrand clinic={clinic}/>
      <div className={s.account}>
        <Link href={home+"?vista=profilo"} aria-current={key==="profilo"?"page":undefined}>Profilo</Link>
        <Link href={home+"/contatti"}>Contatti</Link><Exit/>
      </div>
    </div>
    <div>{key==="oggi" && <p className="eyebrow">{date(today)}</p>}<h1>{title}</h1></div>
    {!profile ? <p role="alert">Profilo non disponibile. Ricarica la pagina.</p>
    : key==="profilo" ? <div>
      <dl className={s.profile}>
        <dt>Nome e cognome</dt><dd>{profile.name}</dd>
        <dt>Email di accesso</dt><dd>{profile.email}</dd>
        <dt>Clinica</dt><dd>{clinic.name}</dd>
      </dl>
      <p>Per correggere i tuoi dati, contatta la segreteria.</p>
    </div>
    : key==="progressi" ? <Progress publications={journey} archived={profile.archived}/>
    : key==="percorso" ? <Journey publications={journey} archived={profile.archived}
        current={v} paused={!!plan && !plan.current} failed={!!plans.error} today={today}/>
    : profile.archived ? <div><h2>Percorso concluso</h2>
      <p>Non ci sono sedute attive. Per iniziare un nuovo percorso, contatta la segreteria.</p>
      <Link className="button" href={home+"/contatti"}>Contatta la clinica</Link></div>
    : plans.error ? <p role="alert">Piani non disponibili. Ricarica la pagina.</p>
      : !plan ? <div><h2>Nessun piano pubblicato</h2><p>Il piano sarà disponibile dopo la pubblicazione da parte del fisioterapista.</p></div>
      : !v ? <div><h2>Piano sospeso</h2><p>Contatta la clinica per sapere quando riprendere.</p></div>
      : key==="calendario" ? <Upcoming version={v} today={today}/>
      : <article className={s.day}>
        <div className={s.hero}>
          <div className={s.art} aria-hidden="true"/>
          <div><span className="pill green">Piano attivo · v{v.version}</span>
            <h2>{v.objective}</h2><p>{v.author}{v.published && " · Pubblicato il "+new Date(v.published).toLocaleDateString("it-IT",{timeZone:"Europe/Rome"})}</p></div>
        </div>
        {history.some(row=>row.started && row.vid!==v.id)
          ? <p>La seduta iniziata oggi segue una versione precedente. Consulta il feedback di oggi.</p>
          : <Today version={v} today={today} programHref={home+"?vista=percorso"}/>}
      </article>}
    {profile && !profile.archived && ((key==="oggi" && v && !plans.error) || key==="progressi") && (records.error
      ? <p role="alert">Sedute non disponibili. Ricarica la pagina.</p>
      : <Sessions key={key} initial={history} user={user} studio={studio} today={today} todayOnly={key==="oggi"}/>)}
    {signature}
    <nav className={s.tabs} aria-label="Area paziente">{tabs.map(([id,label,icon])=>
      <Link key={id} href={id==="oggi" ? home : home+"?vista="+id} aria-current={key===id?"page":undefined}>
        <Icon name={icon}/>{label}
      </Link>)}</nav>
  </div>;
}
