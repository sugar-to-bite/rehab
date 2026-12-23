"use client";

import Link, { Submit } from "@/app/area/feedback";
import { useState } from "react";
import { joinPractice } from "../patients";
import { logout } from "../actions";

export function Invite({
  email,
  staff = false,
}: {
  email?: string;
  staff?: boolean;
}) {
  const [signup, setSignup] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <h1>{staff ? "Invito come fisioterapista" : "Invito allo studio"}</h1>
      {staff ? (
        <p>
          Usa l’indirizzo indicato nell’invito. Accettando entrerai nello studio
          come fisioterapista.
        </p>
      ) : (
        <p>
          Accettando colleghi il tuo account al fisioterapista che ti ha
          invitato. Usa l’indirizzo email comunicato allo studio.
        </p>
      )}
      <form
        action={async (form) => {
          setBusy(true);
          try {
            const response = await joinPractice(
              window.location.hash.slice(1),
              form,
              staff,
            );
            setNotice(response.error ?? response.message ?? "");
            if (response.message) setSignup(false);
          } finally {
            setBusy(false);
          }
        }}
      >
        {email ? (
          <strong>{email}</strong>
        ) : (
          <>
            <label className="field">
              Email
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                name="password"
                minLength={signup ? 12 : 1}
                autoComplete={signup ? "new-password" : "current-password"}
                required
              />
            </label>
            {signup && (
              <p>
                Usa almeno 12 caratteri. Conferma la tua email prima di
                accettare.
              </p>
            )}
          </>
        )}
        <input
          type="hidden"
          name="mode"
          value={signup ? "register" : "login"}
        />
        {notice && <p role="status">{notice}</p>}
        <button className="button primary" disabled={busy} aria-busy={busy}>
          {busy ? (
            <span className="working" role="status">
              Attendi…
            </span>
          ) : email ? (
            "Accetta invito"
          ) : signup ? (
            "Crea account"
          ) : (
            "Accedi e accetta"
          )}
        </button>
      </form>
      {!email && <Link href="/area/recupero?conferma=1">Conferma email</Link>}
      {email ? (
        <form action={logout}>
          <Submit className="button ghost" waiting="Uscita…">
            Esci e riapri il link con un altro account
          </Submit>
        </form>
      ) : (
        <button
          className="button ghost"
          disabled={busy}
          onClick={() => {
            setSignup(!signup);
            setNotice("");
          }}
        >
          {signup ? "Ho già un account" : "Non ho un account"}
        </button>
      )}
    </>
  );
}
