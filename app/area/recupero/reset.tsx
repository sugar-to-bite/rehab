"use client";
import { useState } from "react";
import { Submit } from "../feedback";
import { finishReset, confirmEmail } from "./actions";
export function Reset({ confirm, slug, type }: { confirm: boolean; slug?:string; type?:"invite"|"recovery" }) {
  const [error, set] = useState("");
  return (
    <form
      action={async (form) => {
        set(await (confirm ? confirmEmail(form) : finishReset(form,slug,type)));
      }}
    >
      <label className="field">Email<input name="email" type="email" autoComplete="email" required /></label>
      <label className="field">Codice a 8 cifre<input name="token" inputMode="numeric" pattern="[0-9]{8}" autoComplete="one-time-code" required /></label>
      {!confirm && <>
      <label className="field">
        Nuova password
        <input
          name="password"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
        />
      </label>
      <label className="field">
        Conferma password
        <input
          name="confirm"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
        />
      </label>
      <p>
        Usa almeno 12 caratteri. Dovrai accedere nuovamente sui tuoi
        dispositivi.
      </p>
      </>}
      {error && <p role="alert">{error}</p>}
      <Submit waiting="Aggiornamento…">{confirm ? "Conferma email" : type==="invite" ? "Attiva account" : "Aggiorna password"}</Submit>
    </form>
  );
}
