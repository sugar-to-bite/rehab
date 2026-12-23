# UX-14 · Account e accessi

Usare la [guida operativa](../../accessi.md) e solo account fittizi. Preparare due studi, almeno un amministratore senza incarico clinico, due fisioterapisti e un paziente condiviso. Mantenere sessioni distinte.

| Prova | Risultato atteso |
|---|---|
| Richiedere il recupero con indirizzo presente e assente. Aprire Ho già un codice su un altro dispositivo. Usare il codice due volte. | Identico messaggio iniziale. Il cambio è consentito una sola volta. La vecchia sessione perde l'accesso. |
| Entrare come amministratore senza ruolo clinico. | Si vedono membri e registro, senza schede, esercizi e feedback. |
| Invitare un professionista, revocare o rigenerare, provare link errato o scaduto. | Solo l'ultimo link valido consente al destinatario confermato di entrare nello studio. |
| Nominare un secondo amministratore e provare a sospendere entrambi. | Almeno un amministratore resta attivo. |
| Sospendere il professionista mentre è aperta una seduta. | Il paziente non può inviare il feedback. Lo studio resta accessibile agli altri membri. |
| Riattivare, riprendere esplicitamente il piano e terminare l'assegnazione. | Le informazioni conservate sono disponibili dopo la riattivazione. Dopo la revoca la scheda non è accessibile alle due parti. Le altre assegnazioni funzionano. |
| Filtrare registro per data e azione. | Autore, destinatario, data ed esito visibili. Nessun link di invito, password o testo clinico. |

Per MAIL-01 verificare anche la conferma da altro browser, un codice scaduto dopo 10 minuti, email errata e reinvio prima e dopo 60 secondi. Controllare che la rigenerazione anticipata lasci valido il primo invito. Annotare separatamente accettazione SMTP, arrivo, spam e apertura HTTPS sul telefono. Non salvare i codici nelle evidenze.

Ripetere da tastiera, telefono reale e con lettore di schermo. Controllare messaggi, conferme e accesso al registro. Annotare browser, dispositivo, esito e limiti nella [scheda dello sprint](../../sprints/sprint-6.md).
