"use client";

import { useActionState } from "react";
import { Submit } from "../feedback";
import { acknowledgeAssignment } from "./assignment-actions";

export function Acknowledge({studio,card,receipt}:{studio:string;card:string;receipt:string}) {
  const [message,action] = useActionState(acknowledgeAssignment.bind(null,studio,card,receipt),"");
  return (
    <form action={action}>
      <Submit className="button" waiting="Aggiornamento…">Segna come letto</Submit>
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
