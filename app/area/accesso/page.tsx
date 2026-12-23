import Link, { Submit } from "@/app/area/feedback";
import { authConfig } from "@/lib/auth/config";
import { login } from "../actions";

export default async function Accesso({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string; recuperata?: string; confermata?: string }>;
}) {
  const { errore, recuperata, confermata } = await searchParams;
  if (!authConfig())
    return (
      <>
        <h1>Area riservata non configurata</h1>
        <p>Il servizio di accesso non è attivo in questo ambiente.</p>
      </>
    );
  return (
    <>
      <h1>Accedi a RE.HAB</h1>
      <p>Usa l’account attivato dal tuo studio.</p>
      {confermata && <p role="status">Email confermata. Riapri l’invito per accettarlo.</p>}
      {recuperata && (
        <p role="status">Password aggiornata. Accedi con la nuova password.</p>
      )}
      <form action={login}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        {errore && (
          <p role="alert">Accesso non riuscito. Controlla i dati e riprova.</p>
        )}
        <Submit waiting="Accesso…">Accedi</Submit>
      </form>
      <Link href="/area/recupero?conferma=1">Conferma email</Link>
      <Link href="/area/recupero">Password dimenticata?</Link>
    </>
  );
}
