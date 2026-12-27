# Roadmap RE.HAB

Responsabilità e metodo di lavoro aggiornati il 27 dicembre 2026. Sprint 4, 5 e 6 verificati in locale sulla base `d4439b1b` con modifiche locali. Usare soltanto dati fittizi.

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

## Responsabilità di sviluppo · decisione del 27 dicembre 2026

Fu (Fulvio), con questo Codex, segue lo sviluppo completo del ciclo valutazione → generazione del piano → revisione e pubblicazione del fisioterapista → esecuzione e riscontro del paziente. L'incarico comprende codice, interfacce, persistenza e test del percorso, oltre alla preparazione dei contenuti clinici. La responsabilità di sviluppo non costituisce approvazione delle singole regole cliniche.

| Ambito affidato a Fu su questo Codex | Riferimenti mantenuti |
|---|---|
| KU e protocolli, tabelle decisionali, valutazione strutturata, catalogo esercizi, generazione deterministica e gestione dei casi non coperti | KB-01, PRO-01, MOD-01, DEMO-02 |
| Revisione del fisio, dosi e calendario, approvazione, versioni, aggiornamento del piano e relativo evento email | DEMO-02, MAIL-02 per pubblicazione/aggiornamento |
| Area paziente per svolgere gli esercizi: Oggi, prossime sedute, istruzioni, timer, recuperi, pausa/ripresa, salvataggio, feedback, progressi e percorso; PWA pertinente | APP-01, SES-01, PWA-01, CL-01, CL-02; S9-09 e S9-10 |
| Monitoraggio del fisio, rivalutazione, dimissione e contenuti di mantenimento secondo le decisioni cliniche confermate | CL-01, CL-02, POST-01 |
| Prova completa dal questionario alla seduta e al riscontro del fisio | E2E-01 per questo ciclo, con integrazione alla prova generale |

Le altre attività conservano l'assegnazione corrente. Account, ruoli, assegnazioni, dashboard, posta, schema database e componenti comuni richiedono coordinamento con Federico quando una modifica del percorso li coinvolge. Concordare prima il perimetro dei file e il contratto dei dati, evitando lavori simultanei sugli stessi punti. Deploy e servizi online restano in carico al collega.

La sequenza delle cinque fasi rimane valida. Fu può preparare tabelle decisionali e casi di prova in parallelo alla demo commerciale; gli sviluppi della seduta dipendono dal formato verificato del piano. Le nuove responsabilità non chiudono gli ID aperti e non riaprono il check clinico sospeso. I prossimi blocchi operativi sono:

1. Definire le tabelle KU → input → decisione → esercizi/dosi/calendario e i casi attesi, segnalando le decisioni cliniche ancora aperte.
2. Derivare gli input strutturati della valutazione e il formato versionato del piano; implementare il primo percorso coperto fino alla bozza verificabile.
3. Collegare revisione, pubblicazione e visualizzazione del paziente, mantenendo distinte le versioni.
4. Realizzare esecuzione, ripresa, feedback e monitoraggio; verificare il ciclo completo con dati fittizi e poi su telefono reale.

**Metodo concordato:** sviluppo e prove in locale con Docker/Supabase quando necessari. Codex gestisce i passaggi tecnici di Git e, a ogni versione stabile, ricorda a Fu commit e push indicando esattamente cosa è pronto e cosa manca. [Guida di lavoro condiviso](sviluppo-condiviso.md). Nessun promemoria periodico o monitoraggio automatico attivato.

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

27 dicembre 2026 · Aggiornamento organizzativo di responsabilità e lavoro locale su Windows/PowerShell, base `9e37259`. Fetch riuscito, HEAD allineato a origin/main al controllo; preservate le modifiche locali preesistenti. Verificati 185 collegamenti locali nei sette Markdown del repository interessati e `git diff --check`. Aggiornate anche le istruzioni della biblioteca locale per la continuità fra sessioni. Nessun test applicativo necessario per questa sola modifica documentale, nessuna nuova funzionalità, commit, push o deploy eseguito in questo aggiornamento.
