import Link, { Submit } from "../feedback";
import { requestCode } from "./actions";
import { Reset } from "./reset";
import { clinicMode } from "@/lib/auth/clinic";
import { redirect } from "next/navigation";

export default async function Recovery({searchParams}: {
  searchParams: Promise<{ conferma?: string; inviata?: string; codice?: string; reinvio?: string }>;
}) {
  if ((await clinicMode())) redirect("/area/accesso");
  const { conferma, inviata, codice, reinvio } = await searchParams;
  const confirm = conferma === "1";
  const enter = !reinvio && (confirm || inviata || codice);
  const target = "/area/recupero?" + (confirm ? "conferma=1&" : "");
  return <>
    <h1>{confirm ? "Conferma email" : "Recupera password"}</h1>
    {enter ? <>
      {inviata && <p role="status">{confirm ? "Se la conferma è in sospeso" : "Se l’indirizzo è registrato"} riceverai un codice via email.</p>}
      <p>Il codice vale 10 minuti. Puoi usarlo anche su un altro dispositivo.</p>
      <Reset confirm={confirm} />
      <Link href={target + "reinvio=1"}>Richiedi un altro codice dopo 60 secondi</Link>
    </> : <>
      <form action={requestCode.bind(null,confirm)}>
        <label className="field">Email<input type="email" name="email" autoComplete="email" required /></label>
        <p>Attendi almeno 60 secondi tra due richieste.</p>
        <Submit waiting="Invio…">Invia codice</Submit>
      </form>
      <Link href={target + "codice=1"}>Ho già un codice</Link>
    </>}
    <Link href="/area/accesso">Torna all’accesso</Link>
  </>;
}
