# Roadmap RE.HAB

Aggiornata il 22 dicembre 2026. Stato verificato sul codice condiviso fino a `766d395a`. Usare soltanto dati fittizi.

L’obiettivo è consentire al fisioterapista di assegnare un programma verificato e seguire ciò che il paziente riesce a svolgere. Per priorità e singole funzionalità consulta il [backlog](backlog.md).

| Tappa | Stato | Risultato per chi usa l’app |
|---|---|---|
| [Sprint 1 · Account e studi](sprints/sprint-1.md) | Completato | Ogni utente accede agli studi autorizzati con il ruolo assegnato. |
| [Sprint 2 · Pazienti e inviti](sprints/sprint-2.md) | Completato | Il fisioterapista gestisce le proprie schede e collega il paziente tramite invito. |
| [Sprint 3 · Piani manuali](sprints/sprint-3.md) | Completato | Il professionista programma e pubblica il piano. Il paziente consulta esercizi e calendario. |
| [Audit UX e interventi P1](ux/risultati/2026-12-21-2/audit.md) | R1–R4 verificati in locale | Identità e versione in revisione, protezione del calendario, vista Oggi e contrasto dei badge. |
| [Interventi UX P2 e P3](ux/risultati/2026-12-22/audit.md) | R5–R9 verificati | Errori sulle dosi, conferma di chiusura, modifiche non salvate, stati del piano e settimane. |
| [Sprint 4 · Sedute e feedback](sprints/sprint-4.md) | Pianificato, sviluppo da avviare | Il paziente registra la seduta e il professionista ne consulta gli esiti e l’aderenza. |

## Prossime decisioni

1. Prima di fissare il modello delle sedute, decidere cosa accade se il piano cambia durante l’esecuzione, come trattare gli invii tardivi e come misurare l’aderenza. Le alternative sono nella [scheda dello Sprint 4](sprints/sprint-4.md).
2. In parallelo, approfondire le prove su telefono fisico e con lettore di schermo e raccogliere il riscontro del collaboratore sulla [knowledge base](../knowledge-base/README.md). Lo Sprint 4 può procedere sui piani manuali.
3. Dopo la revisione del materiale sulla meniscectomia, valutare un primo protocollo che generi bozze per il fisioterapista. Date, perimetro e sprint di destinazione sono da concordare.
4. Prima di una sperimentazione con dati reali, riesaminare ruoli, revoche, riservatezza, conservazione dei dati e gestione degli account. Il completamento degli sprint tecnici non attesta l’idoneità all’uso clinico.

## Come leggere lo stato

**Completato** indica funzionalità implementate e verificate nel perimetro descritto. **Pianificato** identifica il prossimo lavoro previsto. **Proposto** identifica ipotesi da valutare. Le schede distinguono le prove già eseguite dai criteri ancora da verificare. I risultati UX restano nell’[archivio](ux/risultati/README.md).

## Prossima demo in clinica

[Percorso a quattro ruoli](visione-demo.md) · Obiettivo proposto. DEMO-01–03 collegano assegnazione, generazione assistita (KB-01 e PRO-01), invio e dashboard. Pianificazione da definire.
