# Backlog di prodotto

[Roadmap](roadmap.md) · [Sprint 4](sprints/sprint-4.md) · [Sprint 5](sprints/sprint-5.md) · [Sprint 6](sprints/sprint-6.md) · [Sprint 7](sprints/sprint-7.md) · [Sprint 8](sprints/sprint-8.md) · [Audit UX](ux/risultati/README.md)

Priorità proposte al 23 dicembre 2026. P0 indica un blocco o un rischio grave, P1 il lavoro essenziale per la prossima consegna, P2 un miglioramento importante, P3 una rifinitura. Gli ID rimangono stabili quando cambia lo stato.

## Lavoro aperto

| ID | Priorità | Funzionalità e risultato atteso | Stato o dipendenza |
|---|---|---|---|
| DEV-01 | P1 | Aggiornare le dipendenze di sviluppo segnalate da npm audit e ripetere i controlli | [Sprint 7](sprints/sprint-7.md) · ultimo audit con 1 critica e 8 moderate, nessuna di produzione · proposto nello Sprint 8 |
| UX-10 | P2 | Verificare su telefono reale e secondo dispositivo compilazione, rete e sospensione (S4-A, S4-D) | [Prova fisica aperta](ux/test/sedute.md) |
| UX-11 | P2 | Verificare VoiceOver o TalkBack, inclusa la distinzione tra campi di esercizi diversi (S4-A, S4-B, S4-C) | [Prova con lettore aperta](ux/test/sedute.md) |
| UX-12 | P2 | Provare su telefono reale creazione, anteprima, differenze e archivio dei modelli (S5-A–D) | [Prova fisica aperta](ux/test/modelli.md) |
| UX-13 | P2 | Verificare con lettore di schermo selezione del modello, dosi, conferme e ritorno del focus | [Prova con lettore aperta](ux/test/modelli.md) |
| CL-01 | P1 | Validare con il fisioterapista questionario, dosi parziali e indicatori (S4-B, S4-C) | [Revisione aperta](ux/test/sedute.md) prima del pilot |
| KB-01 | P2 | Verificare un documento di prova e identificare fonti, lacune e punti da validare | In attesa del riscontro del collaboratore |
| PRO-01 | P2 | Trasformare il protocollo di meniscectomia in una bozza modificabile e tracciabile | Proposto · dipende da KB-01 e revisione clinica |
| UX-14 | P2 | Verificare su telefono reale e con lettore di schermo le operazioni di accesso | [Scenari Sprint 6](ux/test/accessi.md) |
| MAIL-01 | P1 | Configurare posta esterna, origine affidabile e ritorni su più dispositivi | [Sprint 7](sprints/sprint-7.md) · Database allineato e Auth verificato. Variabili configurate solo per Preview. Recupero e invito professionale verificati via HTTPS. Prove manuali aperte per QR e link paziente, conferma in Preview e passaggio PC–telefono. Lettore di schermo in UX-14 · [limiti attuali](accessi.md) |
| PIL-01 | P1 | Verificare permessi, ciclo di vita dei dati e requisiti di riservatezza | Prerequisito per dati reali, parte tecnica proposta nello Sprint 8 |

Per R5–R9 consultare le [evidenze e i criteri di accettazione](ux/risultati/2026-12-21/audit.md). La priorità del pilot riguarda il passaggio a dati reali e non blocca le prove con dati fittizi.

## Funzionalità completate

| ID | Consegna | Verifica |
|---|---|---|
| S1 | Autenticazione, studi, ruoli e assegnazioni | [Sprint 1](sprints/sprint-1.md) |
| S2 | Dashboard, schede, ricerca, archivio e inviti monouso | [Sprint 2](sprints/sprint-2.md) |
| S3 | Valutazioni private, libreria, piano, calendario, versioni e storico | [Sprint 3](sprints/sprint-3.md) |
| S4-A | Aprire la seduta di oggi e registrare esiti per gli esercizi assegnati | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S4-B | Raccogliere dolore, difficoltà e motivi di omissione e inviare il riepilogo | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S4-C | Consultare storico e aderenza con conteggi verificabili | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S4-D | Proteggere le sedute da accessi impropri, invii doppi e interruzioni | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S5-A | Libreria personale di modelli per studio | [Chiusura tecnica locale](sprints/sprint-5.md) |
| S5-B | Creazione da zero o da piano pubblicato | [Chiusura tecnica locale](sprints/sprint-5.md) |
| S5-C | Applicazione del modello a una bozza | [Chiusura tecnica locale](sprints/sprint-5.md) |
| S5-D | Versioni, archiviazione e tracciabilità | [Chiusura tecnica locale](sprints/sprint-5.md) |
| ACC-01 | Recupero password, amministrazione degli studi e revoca delle assegnazioni | [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-A | Recupero password | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-B | Permessi amministrativi per studio | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-C | Inviti ai professionisti | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-D | Sospensioni e revoche con conservazione dello storico | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-E | Registro delle operazioni amministrative | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S7-A–D | Posta, codici, inviti professionali e reinvio | [Chiusura tecnica](sprints/sprint-7.md) · MAIL-01 e UX-14 aperti |
| UX-R1–R4 | Verifica paziente, copia settimana, Oggi e contrasto | [Rapporto P1](ux/risultati/2026-12-21-2/audit.md) |
| UX-R5–R9 | Dosi incomplete, chiusura definitiva, modifiche da conservare, stati vuoti e settimane | [Rapporto P2 e P3](ux/risultati/2026-12-22/audit.md) |

## [Prossima demo](visione-demo.md) · Da pianificare

- DEMO-01 · Segreteria, utenti, assegnazioni e accesso del paziente.
- DEMO-02 · Valutazione, bozza automatica, approvazione e invio. Dipende da KB-01 e PRO-01.
- DEMO-03 · Dashboard admin e prova dei ruoli cumulabili per studio.

MAIL-01 · [Gmail temporaneo](accessi.md) predisposto per le conferme. SMTP attivo. Restano verifica con seconda casella e sostituzione prima del pilot.
