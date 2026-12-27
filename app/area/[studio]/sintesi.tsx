import Link, { Submit } from "../feedback";
import { logout } from "../actions";
import { Calendar, date, Program, Today, type Version } from "../plans/program";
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

export function PatientHome({clinic,studio,user,today,view,plans,records}: {
  clinic:ClinicIdentity; studio:string; user:string; today:string; view?:string;
  plans:{data:{current:Version|null}[]|null;error:unknown};
  records:{data:Session[]|null;error:unknown};
}) {
  const [key,title]=tabs.find(([id])=>id===view) ?? tabs[0];
  const plan=plans.data?.[0];
  const v=plan?.current;
  const history=records.data ?? [];
  const home="/area/"+studio;
  return <div className={s.patient} style={clinicStyle(clinic.slug)}>
    <div className={s.head}><ClinicBrand clinic={clinic}/>
      <div className={s.account}><Link href={home+"/contatti"}>Contatti</Link><Exit/></div>
    </div>
    <div><p className="eyebrow">{date(today)}</p><h1>{title}</h1></div>
    {key==="progressi" ? <>
      <p>Qui trovi le sedute recenti e i feedback inviati.</p>
      {!records.error && !history.length && <p>Nessuna seduta recente.</p>}
    </> : plans.error ? <p role="alert">Piani non disponibili. Ricarica la pagina.</p>
      : !plan ? <div><h2>Nessun piano pubblicato</h2><p>Il piano sarà disponibile dopo la pubblicazione da parte del fisioterapista.</p></div>
      : !v ? <div><h2>Piano sospeso</h2><p>Contatta la clinica per sapere quando riprendere.</p></div>
      : key==="calendario" ? <Calendar version={v} today={today}/>
      : key==="percorso" ? <Program version={v} today={today}/>
      : <article className={s.day}>
        <div className={s.hero}>
          <div className={s.art} aria-hidden="true"/>
          <div><span className="pill green">Piano attivo · v{v.version}</span>
            <h2>{v.objective}</h2><p>{v.author}{v.published && " · Pubblicato il "+new Date(v.published).toLocaleDateString("it-IT",{timeZone:"Europe/Rome"})}</p></div>
        </div>
        <Today version={v} today={today} programHref={home+"?vista=percorso"}/>
      </article>}
    {(key==="oggi" || key==="progressi") && (records.error
      ? <p role="alert">Sedute non disponibili. Ricarica la pagina.</p>
      : <Sessions key={key} initial={history} user={user} studio={studio} today={today} todayOnly={key==="oggi"}/>)}
    {signature}
    <nav className={s.tabs} aria-label="Area paziente">{tabs.map(([id,label,icon])=>
      <Link key={id} href={id==="oggi" ? home : home+"?vista="+id} aria-current={key===id?"page":undefined}>
        <Icon name={icon}/>{label}
      </Link>)}</nav>
  </div>;
}
