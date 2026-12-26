"use client";

import { useFormStatus } from "react-dom";

export function ProfileButton({ clinic, value, label }: {
  clinic: string; value: string; label: string;
}) {
  const { pending, data } = useFormStatus();
  const active = pending && data?.get("profile") === value;
  const [name, state] = label.split(" · ");
  return (
    <button type="submit" name="profile" value={value} disabled={pending}
      aria-label={label + " · " + clinic} aria-busy={active}>
      {active ? <span role="status">Accesso…</span> : name}
      {state && <small>{state}</small>}
    </button>
  );
}
