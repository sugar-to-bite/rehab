# Verifica P2 e P3 · 22 dicembre 2026

Build locale basata su 8c20b5cd con gli interventi R5–R9 del [rapporto iniziale](../2026-12-21/audit.md). Confermate le regressioni funzionali coperte dai [test P1](../2026-12-21-2/audit.md). Nessuna migrazione.

Playwright Chromium headless, Supabase locale, dati fittizi e sessioni separate. **24/24 test superati** in 2,5 minuti prima della pubblicazione. Superati anche build, lint, TypeScript e test SQL di isolamento.

| Prova | Ruolo | 1366×768 | 1920×1080 | 390×844 | 360×800 |
|---|---|---|---|---|---|
| UX-01 accesso e uscita | Entrambi | ✓ | ✓ | ✓ | ✓ |
| UX-02/03 ricerca, validazione e invito | F | ✓ | ✓ | ✓ | ✓ |
| UX-04 valutazione e attesa | F | ✓ | ✓ | ✓ | ✓ |
| UX-05/06 esercizi, piano e versioni | F/P | ✓ | ✓ | ✓ | ✓ |
| UX-07 sospensione, ripresa, chiusura e storico | F/P | ✓ | ✓ | ✓ | ✓ |
| UX-08 Oggi e istruzioni | P | ✓ | ✓ | ✓ | ✓ |
| UX-09 dialoghi, Esc e ritorno focus, tocco sui mobili | F/P | ✓ | ✓ | ✓ | ✓ |

✓ indica il superamento del campione automatico. F = fisioterapista, P = paziente.

| ID | Esito osservato |
|---|---|
| R5 | Tre esercizi omonimi, secondo senza dose. Il focus raggiunge Ripetizioni con descrizione associata al secondo esercizio. Correggendo sparisce l’errore e restano i valori del primo e del terzo. |
| R6 | Esc e Annulla consentono di riaprire la conferma. Chiudi definitivamente rimuove il piano dalla vista paziente e conserva lo storico. |
| R7 | Annulla e icona di chiusura consentono di continuare senza perdere i dati. Esc seguito da Scarta modifiche riporta il focus al comando iniziale. Alla riapertura la valutazione è vuota. |
| R8 | La pagina senza piano invita a contattare lo studio se il piano era atteso. In sospensione indica di chiedere al fisioterapista quando riprendere. |
| R9 | Partenza 29 dicembre 2026. Per ciascun esercizio la prima intestazione include entrambi gli anni, la seconda il 2027. Nessun overflow orizzontale nel dialogo misurato. |

Limiti della verifica: messaggio di errore di caricamento controllato nel codice senza simulare un guasto del servizio. UX-09 campionario, senza lettore di schermo o telefono fisico. La conferma di scarto riguarda i comandi dei dialoghi clinici, non la chiusura del browser.
