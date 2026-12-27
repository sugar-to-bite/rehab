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
| [Sprint 8 · Fondamenta](sprints/sprint-8.md) | Chiusura tecnica locale · S8-01–11 verificati in locale | Demo locale ripristinabile con due cliniche e 30 pazienti. Permessi e isolamento verificati tra Aurora e Bosco. Nessun rilascio. |
| [Sprint 9 · Demo commerciale](sprints/sprint-9.md) | In corso · S9-04 operativo e S9-05 verificati in locale, S9-06 in prova, [S9-07 e S9-08 verificati in locale](sprints/sprint-9.md#s9-08-in-locale) | [C · Sintesi](ux/s9-01/c.png) con dashboard admin. Percentuali da validare. [MVP con schema unico e accesso diretto](sprints/sprint-9.md#demo-online-per-i-test). |

## Nuova sequenza concordata

26 dicembre 2026: su richiesta di Fulvio aggiunto il [prototipo locale della valutazione meniscale](ux/prototipo-valutazione-menisco.md), nella scheda paziente del fisioterapista → Valutazioni. È una prova di raccolta dati collegata a PRO-01, con sola bozza di sessione e senza generazione del programma. Non completa la fase del motore clinico e non modifica il perimetro dello Sprint 8.

[Visione](product-vision.md) · [Requisiti](requirements.md) · [Punti aperti](open-questions.md)

| Ordine | Risultato da verificare | Backlog |
|---|---|---|
| 1. Fondamenta | Isolamento tra cliniche, personale, inviti email e riassegnazione con storico | ORG-01–02, DEMO-01, PAT-01 |
| 2. Demo commerciale | Quattro aree, co-branding e anteprime dichiarate del ritorno dei pazienti | BRAND-01, DEMO-03, RET-01, APP-01 |
| 3. Motore clinico | Valutazione unica, regole adattive, approvazione, invio e mantenimento statico | KB-01, PRO-01, MOD-01, DEMO-02, MAIL-02, CL-02, POST-01 |
| 4. Seduta guidata | Esecuzione da smartphone e progressi secondo le decisioni di Fu | SES-01, PWA-01, CL-01 |
| 5. Prova completa | Dall'ingresso alla riattivazione, con dati fittizi e risultati ripetibili | E2E-01, DEV-01, PIL-01 tecnico |

L'ordine delle cinque fasi e il perimetro dello [Sprint 8](sprints/sprint-8.md) sono confermati. Lo [Sprint 9](sprints/sprint-9.md) prepara la fase 2. Le fasi successive restano da pianificare. RET-02 è futuro. COMM-01 rimane da validare.

## Sprint 8 · Cinque decisioni confermate

1. **Identità** · Un account per clinica, stessa email ammessa in cliniche diverse e accesso tramite URL dedicato alla struttura.
2. **Ruoli** · I permessi dei ruoli assegnati esplicitamente si cumulano solo nella stessa clinica.
3. **Ingresso** · La segreteria può registrare un paziente in attesa di assegnazione.
4. **Sospensione** · La segreteria riassegna i pazienti del fisioterapista sospeso.
5. **Ambiente** · Ripartenza pulita solo in locale con dati fittizi ripristinabili. Dati e servizi online restano invariati.

Gli undici interventi S8-01–S8-11 possono procedere indipendentemente dalle risposte di Fu. Il perimetro esclude rilascio e dati reali.

## Prossime decisioni

PRO-01 · 26 dicembre 2026: confermato l'obiettivo di risposte chiuse per tutti i campi che guidano logiche, con misure numeriche strutturate e controlli fra risposte. Forza quantitativa facoltativa per ora, senza blocco del primo piano dovuto alla sua sola assenza. [Criteri e limiti nel backlog](backlog.md); conversione e motore non implementati da questa registrazione. Regole/dosi restano da verificare.

26 dicembre 2026: aggiunto lo [script della valutazione meniscale locale](testing/valutazione-meniscale-locale.md), con compilazione del caso fittizio e pausa prima del salvataggio. Verificata la compilazione di 61 campi; resta una prova dell'interfaccia, senza attivazione del motore clinico.

26 dicembre 2026: predisposta una [compilazione Playwright del piano locale](testing/piano-paziente-locale.md) con scheda dedicata e dati fittizi, come primo strumento per E2E-01. Copre il piano manuale attuale; non completa il percorso dalla valutazione al programma e richiederà adattamento dopo le modifiche di Federico.

1. Confermare i due KPI di segreteria [in prova in S9-06](sprints/sprint-9.md#s9-06-in-locale). Le verifiche manuali MAIL-01 e UX-14 restano nel backlog. Prima del pilot completare PIL-01, inclusa la configurazione della posta esterna e la verifica delle procedure di accesso dello [Sprint 6](sprints/sprint-6.md).
2. Tenere nel [backlog](backlog.md) le verifiche manuali UX-10, UX-11 e CL-01 dello Sprint 4 e UX-12 e UX-13 dello Sprint 5 e UX-14 dello Sprint 6, senza bloccare la pianificazione.
3. Proseguire KB-01 con il collaboratore. PRO-01 richiede fonti e revisione clinica del percorso di meniscectomia.
4. Discutere LEG-01 con il legale senza preselezionare soluzioni per privacy e consensi. Prima di una sperimentazione con dati reali, riesaminare ruoli, revoche, riservatezza, conservazione dei dati e gestione degli account. Il completamento degli sprint tecnici non attesta l’idoneità all’uso clinico.

## Come leggere lo stato

**Completato** indica funzionalità implementate e verificate nel perimetro descritto. **Pianificato** identifica il prossimo lavoro previsto. **Proposto** identifica ipotesi da valutare. Le schede distinguono le prove già eseguite dai criteri ancora da verificare. I risultati UX restano nell’[archivio](ux/risultati/README.md).

## Prossima demo in clinica

[Percorso a quattro ruoli](visione-demo.md) · In fase 2 usare esempi dichiarati per i flussi futuri. La generazione effettiva DEMO-02 dipende dalla fase 3.

MAIL-01 · [Gmail temporaneo](accessi.md) per la demo, da sostituire prima del pilot. SMTP attivo, verifica del percorso paziente aperta.

## Verifica della revisione documentale

Windows, PowerShell e Node, base Git `2e8f6415`. Confrontati documentazione e codice locale per appartenenze agli studi, inviti QR e modelli personali. Verificati 107 collegamenti locali nei nove Markdown interessati, conservazione degli ID del backlog e `git diff --check`. Solo documentazione. Nessun test applicativo, convalida clinica o legale, modifica ai servizi o rilascio.
Per la demo locale sono disponibili i [profili di accesso dello Sprint 9](sprints/sprint-9.md#profili-per-la-demo-locale).
