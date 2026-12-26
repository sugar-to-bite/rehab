import { clinic } from "@/lib/auth/clinic";
import { ClinicAccessPanel } from "../../clinic-brand";
import Link, { Submit } from "../../feedback";
import { clinicLogin } from "../../actions";
import { clinicCode } from "../../recupero/actions";
import { Reset } from "../../recupero/reset";
import { demoProfiles } from "../demo";
import { DemoLogin } from "../demo-login";

export default async function ClinicAccess({params,searchParams}: {
  params: Promise<{slug:string}>;
  searchParams: Promise<{modo?:string; errore?:string; esito?:string; inviata?:string}>;
}) {
  const {name,slug} = await clinic((await params).slug);
  const {modo,errore,esito,inviata} = await searchParams;
  const path = "/area/clinica/"+slug;
  const code = modo === "invite" || modo === "recovery";
  const request = modo === "richiesta";
  const profiles = code || request ? null : await demoProfiles(slug);
  const content = code ? <>
      <h2>{modo === "invite" ? "Attiva il tuo account" : "Recupera password"}</h2>
      {inviata && <p role="status">Se l’indirizzo è registrato, riceverai un codice via email.</p>}
      <p>Inserisci l’ultimo codice ricevuto per {name}. Vale 10 minuti e puoi usarlo una sola volta.</p>
      {modo === "invite" && <p>Puoi aprire il link dell’email su un altro dispositivo e inserire lì il codice.</p>}
      <Reset key={modo} confirm={false} slug={slug} type={modo} />
      {modo === "invite" ? <p>Se il codice è scaduto, chiedi alla clinica di reinviare l’invito. Tra due invii devono passare almeno 60 secondi.</p>
        : <Link href={path+"?modo=richiesta"}>Richiedi un altro codice dopo 60 secondi</Link>}
    </> : <>
      {esito && <p role="status">{esito === "invite" ? "Account attivato." : "Password aggiornata."} Accedi con la nuova password.</p>}
      {request && <p>Riceverai il codice per questa clinica. Attendi 60 secondi tra due richieste.</p>}
      <form action={(request ? clinicCode : clinicLogin).bind(null,slug)}>
        <label className="field">Email<input name="email" type="email" autoComplete="email" required /></label>
        {!request && <label className="field">Password<input name="password" type="password" autoComplete="current-password" required /></label>}
        {errore && <p role="alert">Accesso non riuscito. Verifica la clinica e le credenziali.</p>}
        <Submit waiting={request ? "Invio…" : "Accesso…"}>{request ? "Invia codice" : "Accedi"}</Submit>
      </form>
      {request ? <Link href={path+"?modo=recovery"}>Ho già un codice</Link> : <>
        <Link href={path+"?modo=richiesta"}>Password dimenticata?</Link>
        <Link href={path+"?modo=invite"}>Attiva account con codice</Link>
      </>}
    </>;
  return <ClinicAccessPanel clinic={{name,slug}}>
    {profiles ? <DemoLogin slug={slug} initial={profiles}>{content}</DemoLogin> : content}
    {(code || request) && <Link href={path}>Torna all’accesso</Link>}
  </ClinicAccessPanel>;
}
