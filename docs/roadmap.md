# Roadmap RE.HAB

Aggiornata il 23 dicembre 2026. Sprint 4, 5 e 6 verificati in locale sulla base `d4439b1b` con modifiche locali. Usare soltanto dati fittizi.

L’obiettivo è consentire al fisioterapista di assegnare un programma verificato e seguire ciò che il paziente riesce a svolgere. Per priorità e singole funzionalità consulta il [backlog](backlog.md).

| Tappa | Stato | Risultato per chi usa l’app |
|---|---|---|
| [Sprint 1 · Account e studi](sprints/sprint-1.md) | Completato | Ogni utente accede agli studi autorizzati con il ruolo assegnato. |
| [Sprint 2 · Pazienti e inviti](sprints/sprint-2.md) | Completato | Il fisioterapista gestisce le proprie schede e collega il paziente tramite invito. |
| [Sprint 3 · Piani manuali](sprints/sprint-3.md) | Completato | Il professionista programma e pubblica il piano. Il paziente consulta esercizi e calendario. |
| [Audit UX e interventi P1](ux/risultati/2026-12-21-2/audit.md) | R1–R4 verificati in locale | Identità e versione in revisione, protezione del calendario, vista Oggi e contrasto dei badge. |
| [Interventi UX P2 e P3](ux/risultati/2026-12-22/audit.md) | R5–R9 verificati | Errori sulle dosi, conferma di chiusura, modifiche non salvate, stati del piano e settimane. |
| [Sprint 4 · Sedute e feedback](sprints/sprint-4.md) | Chiuso tecnicamente · verificato in locale | Il paziente registra la seduta e il professionista ne consulta gli esiti e l’aderenza. |
| [Sprint 5 · Modelli personali](sprints/sprint-5.md) | Chiuso tecnicamente · verificato in locale | Il fisioterapista prepara una nuova bozza riutilizzando esercizi, dosi e calendario. |
| [Sprint 6 · Account e accessi](sprints/sprint-6.md) | Chiuso tecnicamente · verificato in locale | Recuperare l’account e amministrare accessi e revoche senza perdere lo storico. |
| [Sprint 7 · Posta e accesso da più dispositivi](sprints/sprint-7.md) | Chiuso tecnicamente · recupero e invito professionale verificati in Preview HTTPS | Ricevere inviti e completare conferma e recupero anche da telefono. |
| [Sprint 8 · Prova completa con dati fittizi](sprints/sprint-8.md) | Proposto | Verificare il percorso dall’invito alla seduta e alla revoca prima del pilot. |

## Prossime decisioni

1. Decidere il perimetro dello Sprint 8. Le verifiche manuali MAIL-01 e UX-14 restano nel backlog. Prima del pilot completare PIL-01, inclusa la configurazione della posta esterna e la verifica delle procedure di accesso dello [Sprint 6](sprints/sprint-6.md).
2. Tenere nel [backlog](backlog.md) le verifiche manuali UX-10, UX-11 e CL-01 dello Sprint 4 e UX-12 e UX-13 dello Sprint 5 e UX-14 dello Sprint 6, senza bloccare la pianificazione.
3. Proseguire KB-01 con il collaboratore. PRO-01 richiede fonti e revisione clinica del percorso di meniscectomia.
4. Prima di una sperimentazione con dati reali, riesaminare ruoli, revoche, riservatezza, conservazione dei dati e gestione degli account. Il completamento degli sprint tecnici non attesta l’idoneità all’uso clinico.

## Come leggere lo stato

**Completato** indica funzionalità implementate e verificate nel perimetro descritto. **Pianificato** identifica il prossimo lavoro previsto. **Proposto** identifica ipotesi da valutare. Le schede distinguono le prove già eseguite dai criteri ancora da verificare. I risultati UX restano nell’[archivio](ux/risultati/README.md).

## Prossima demo in clinica

[Percorso a quattro ruoli](visione-demo.md) · Obiettivo proposto. DEMO-01–03 collegano assegnazione, generazione assistita (KB-01 e PRO-01), invio e dashboard. Pianificazione da definire.

MAIL-01 · [Gmail temporaneo](accessi.md) per la demo, da sostituire prima del pilot. SMTP attivo, verifica del percorso paziente aperta.
