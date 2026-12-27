# Sprint 9 · Demo commerciale

## Demo online per i test

26/12/2026 · Consolidamento applicato su Supabase rehab e pubblicato su Vercel con `b36f2332`. Rimossi i cinque account precedenti e il vecchio studio. Confermati 39 account collegati, 30 schede, 20 piani e otto tabelle pubbliche con RLS. Nessuna tabella duplicata. Lint, typecheck, build e creazione da zero con PGlite e Auth simulata superati su Windows. Su Edge a 390 × 844 verificati accesso, pagina iniziale e uscita di admin e segreteria Aurora, fisioterapista e paziente Bosco. Scritture cliniche non riprovate.

26/12/2026 · DEMO-03. Aurora e Bosco condividono le tabelle standard e le funzioni di rehab_private. Accesso pubblico da /area/demo con un clic su uno dei 39 profili. REHAB_DEMO_SECRET resta sul server Vercel. Chiunque può modificare i dati fittizi anche come amministratore. I dati dei test persistono. Inviti via email e recupero dei profili demo esclusi. La validazione delle percentuali resta aperta.

Prima del consolidamento, verificati da Windows typecheck, build e accesso Supabase con admin Aurora e paziente Bosco. Dashboard admin HTTP 200. Entrambi vedono zero studi storici. Controllati i conteggi di 30 schede demo, uno studio e cinque utenti preesistenti. Test del deploy separato dalle verifiche del database.

26/12/2026 · Verifica pre-pubblicazione su Windows dopo integrazione di f6f3a989. Lint e typecheck superati. [Selettore profili](../../scripts/clinics/README.md) incluso solo nella demo locale. Istanza sulla porta 3119 spenta, accesso non riprovato in questa verifica. Nessun deploy verificato.

**In corso · S9-01–03, parte operativa di S9-04 e anteprime S9-05 integrati in locale. Percentuali in attesa di validazione. Demo riservata ai test.**

[Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Scenario](../visione-demo.md) · [Requisiti](../requirements.md) · [Regole UX](../ux/ui-ux-guidelines.md) · [Sprint 8](sprint-8.md#s8-11-in-locale)

## Obiettivo

Mostrare in 10–15 minuti come la clinica accoglie Alex, coordina due professionisti e mantiene il rapporto con il paziente. Quattro account separati per ruolo, un secondo fisioterapista e un secondo paziente di confronto. Lavorare sulla demo locale S8-10 con soli dati fittizi. Conservare permessi e separazione tra cliniche verificati in S8-11.

## Interventi e criteri di accettazione

Assegnazione del 27 dicembre 2026: S9-09 e S9-10, nell'ambito del percorso di esercizi del paziente, passano a Fu su questo Codex. Perimetro e criteri restano quelli della tabella; le attività condivise S9-11/S9-12 richiedono integrazione con il lavoro del collega. [Responsabilità complessive e sequenza del ciclo clinico](../roadmap.md#responsabilità-di-sviluppo--decisione-del-27-dicembre-2026). Questa assegnazione non completa gli interventi né approva le formule dei progressi.

S9-06 in prova locale con KPI da confermare. S9-07 e S9-08 verificati in locale. Da completare S9-09–12 e le percentuali di S9-04 dopo approvazione delle formule. L'ordine numerico è la sequenza proposta. Definiti i casi di prova di S9-11, restano da completare il popolamento e la prova finale.

| ID | Priorità | Backlog | Risultato verificabile |
|---|---|---|---|
| S9-01 | P0 | DEMO-03, APP-01 | Scegliere la direzione visiva. Definire navigazione per ruolo, tipografia, spazi, colori, stati e componenti. Verificare tastiera e mobile prima di estendere il disegno. |
| S9-02 | P0 | BRAND-01 | RE.HAB configura nome, logo e colori distinti per Aurora e Bosco. Verificare firma Powered by RE.HAB, contrasto e coerenza tra accesso, area paziente e invito Mailpit. |
| S9-03 | P1 | BRAND-01 | L'admin aggiorna solo recapiti e orari. Mostrare indirizzo, mappa, telefono, WhatsApp, email e sito, segnalare l'apertura esterna e verificare le destinazioni senza inviare messaggi. |
| S9-04 | P0 | DEMO-03 | L'admin consulta pazienti, fisioterapisti e programmi attivi o conclusi. Controllare numeri e andamento rispetto al dataset. Aderenza e completamento richiedono formule approvate. Accesso clinico in lettura. |
| S9-05 | P0 | RET-01 | Separare fidelizzazione, ritorno, riattivazione e confronti tra professionisti e protocolli. Ogni grafico mantiene «Anteprima · dati fittizi» anche se isolato. |
| S9-06 | P1 | DEMO-03 | La segreteria vede due indicatori concordati e gestisce anagrafiche, inviti, assegnazioni e rientri. Escludere dati clinici e controllare i conteggi dopo una modifica. |
| S9-07 | P0 | DEMO-03 | Il fisioterapista vede attività e segnalazioni, comprese le revisioni dopo riassegnazione. Le priorità cliniche non validate restano anteprime. |
| S9-08 | P1 | DEMO-03 | Tab Pazienti separata con ricerca e filtri sugli assegnati. Aprire la scheda corretta e ritrovare filtri e storico al ritorno. Riprovare la revoca a sessione aperta. |
| S9-09 | P0 | APP-01 | Su telefono Oggi mostra solo la giornata, Prossime sedute il calendario. Separare Profilo e Contatti. Provare attesa, riposo, pausa e dimissione simulata. |
| S9-10 | P1 | APP-01 | Progressi e Percorso hanno viste distinte. Esporre solo versioni pubblicate, spiegare dati mancanti e distinguere gli esempi in attesa di FU-08. |
| S9-11 | P0 | DEMO-03, RET-01 | Preparare Alex, un secondo paziente, due fisioterapisti e storico di più mesi. Ripristinare due volte e confrontare indicatori, identità e assegnazioni. |
| S9-12 | P0 | Tutti e quattro | Eseguire la demo completa in 10–15 minuti. Registrare tempi, problemi UX, permessi, regressioni ed esiti per ID prima della chiusura. |

## S9-01 · Direzione scelta

Aprire in un browser il [confronto locale](../ux/s9-01/index.html). La barra superiore serve solo alla revisione. Cambiare direzione e ruolo mantenendo lo stesso scenario. I comandi disegnati nelle tavole illustrano il layout. Nessun dato viene letto o scritto nell'app.

| Tavola | Scelta visiva | Aspetto da verificare |
|---|---|---|
| [A · Equilibrio](../ux/s9-01/a.png) | Barra laterale petrolio, superfici chiare, grafici essenziali | Leggibilità durante il cambio di ruolo e spazio disponibile per i dati |
| [B · Studio](../ux/s9-01/b.png) | Navigazione orizzontale, fondo caldo e titoli con grazie | Identità della clinica e leggibilità delle liste dense |
| [C · Sintesi](../ux/s9-01/c.png) | Griglia compatta, gerarchia numerica e testate a contrasto | Rapidità di scansione e chiarezza della prossima azione su mobile |

Scelta confermata **C · Sintesi** per tutte le aree. [Regole comuni](../ux/ui-ux-guidelines.md#struttura-visiva). Le tavole rimangono un riferimento visivo. I conteggi nelle home derivano dalle schede visibili al ruolo. Le schede aperte includono anche chi attende la valutazione e non indicano il numero di programmi attivi. Per la segreteria vedi i due indicatori in prova in S9-06.

## S9-02 in locale

Il nome proviene dalla clinica in Supabase. RE.HAB configura [logo e colori](../../lib/clinic-brands.json) per slug. Per la demo sono stati scelti sole e blu per Aurora, abeti e verde per Bosco. Le home del personale, l'accesso, l'area paziente e i messaggi del webhook locale usano la stessa identità. Il profilo senza configurazione ha un marchio neutro. Per i recapiti vedere S9-03.

- [Prova grafica](../../scripts/clinics/test-brand.mjs) su Windows, Chromium a 320 px e Mailpit demo. Stessa email nelle due cliniche, accesso, quattro sezioni paziente e collegamento dalla mail di esempio alla pagina di attivazione. Controllati nome, firma, logo incorporato, versione testuale e colori. Contrasto minimo fra le coppie provate di testo e sfondo pari a 6,13 per Aurora e 6,97 per Bosco.
- [Prova di attivazione](../../scripts/clinics/test-invites.mjs) con invito-demo-902 su Aurora in rehab-clinics. Verificati invio tramite hook, reinvio, invalidazione, attivazione e riuso respinto. L'account di prova resta nella sola istanza di test. Per Bosco è stato usato un invito dimostrativo senza codice valido.
- [Guida locale](../../scripts/clinics/README.md#s9-02). Nessun rilascio o invio esterno. La compatibilità delle immagini incorporate con client email esterni resta da verificare prima del pilot.

## S9-03 in locale

Pagina Contatti dal menu del personale e dall'intestazione paziente, disponibile anche dopo la dimissione. RE.HAB inizializza la scheda. L'admin della clinica può aggiornare indirizzo postale, telefono, WhatsApp, email, sito HTTPS e orari. Il link Google Maps deriva dall'indirizzo. I campi vuoti sono nascosti. Nome, logo e colori rimangono gestiti da RE.HAB.

- [Test SQL](../../scripts/clinics/check-contacts.sql) su Supabase locale rehab-demo, con rollback. Otto profili tra Aurora e Bosco, aggiornamento admin, blocco delle modifiche degli altri ruoli, isolamento, sospensione, revisioni concorrenti e vincoli sui campi. Provata anche la creazione di una clinica tramite service_role con rollback.
- [Test browser](../../scripts/clinics/test-contacts.mjs) su Windows con Chromium Playwright a 320 e 1280 px. Apertura da tastiera, identità della sede, consultazione di un paziente dimesso, accesso fuori clinica negato, annullamento, numero non valido, salvataggio, lettura dal paziente e ripristino degli orari. Controllate le cinque destinazioni in entrambe le sedi senza aprire servizi esterni.
- [Guida locale](../../scripts/clinics/README.md#s9-03). Dati dimostrativi. Nessuna verifica della reperibilità dei recapiti, delle app native o delle destinazioni online. Nessun rilascio.

## S9-04 in locale

Dashboard amministratore con aggregati della sola clinica, senza note o dati identificativi nel risultato della [funzione SQL](../../supabase/migrations/20261226150311_clinics.sql). Le schede restano consultabili in lettura per il solo ruolo admin. I privilegi espliciti aggiuntivi restano distinti.

| Caso di riferimento per S9-11 | Pazienti incluse schede archiviate | Fisioterapisti abilitati | Programmi attivi | Conclusi |
|---|---:|---:|---:|---:|
| Aurora | 15 | 3 | 8 | 2 |
| Bosco | 15 | 2 | 7 | 3 |

- I programmi attivi sono pubblicati, aperti e su schede non archiviate. Le pause hanno un conteggio separato. Le chiusure sono cumulative e non equivalgono a sedute completate.
- Andamento per prime pubblicazioni e chiusure, su quattro intervalli di sette giorni fino a oggi oppure sei mesi di calendario incluso quello corrente. Date di Roma. Ogni programma conta una volta per evento. Una revisione non vale come nuovo programma.
- Sedute previste negli ultimi 28 giorni incluso oggi, con e senza feedback e completate per intero in base all'ultima risposta. Escluse le interruzioni del professionista. I numeri sono calcolati sui dati fittizi di S8-10. Nessuna percentuale finché mancano formule approvate, inclusi recuperi e assenze. RET-01 resta separato in S9-05.
- Windows, Supabase locale, Chromium Playwright. [Prova browser](../../scripts/clinics/test-dashboard.mjs) su entrambe le sedi a 1440, 1024, 390 e 320 px con selezione del periodo, dettaglio da tastiera e consultazione in lettura. [Prova SQL](../../scripts/clinics/check-dashboard.sql) con rollback per totali, limite dei 28 giorni, bozza, seconda pubblicazione, feedback corretto, pausa, chiusura e isolamento. [Comandi](../../scripts/clinics/README.md#s9-04). Nessun dispositivo fisico o rilascio.

## S9-05 in locale

Cinque grafici statici separati dai conteggi admin. Definizioni e valori illustrativi identici nelle due cliniche, senza formule approvate o letture aggiuntive dal database.

26/12/2026 · Windows, Next dev e Supabase locale rehab-demo. [Test dashboard](../../scripts/clinics/test-dashboard.mjs) superato in Chromium su Aurora e Bosco a 1440, 1024, 390 e 320 px. Verificati etichette, numero di valori, larghezza delle schede, intervalli e sola lettura. Dispositivi fisici e lettore di schermo da provare. Nessun rilascio.

Casi proposti per S9-11, da popolare e riprovare dopo due ripristini in entrambe le cliniche

- Alex continua lo stesso percorso da settembre a novembre con il primo fisioterapista. Verificare continuità senza ritorno né riattivazione.
- Un secondo paziente conclude a settembre, torna in clinica a ottobre e viene riattivato dalla segreteria a novembre con il secondo fisioterapista. Verificare le date distinte, lo storico e i due protocolli.

## S9-06 in locale

La [migrazione](../../supabase/migrations/20261226233503_reception_metrics.sql) aggiunge solo due totali alla lista autorizzata della segreteria. Proposta da confermare per la demo

- Pazienti con percorso attivo secondo S9-04. Scheda non archiviata e programma aperto con almeno una pubblicazione, anche se il calendario è terminato. Esclusi pause, chiusure e sole bozze.
- Tra questi, percorsi con ultimo giorno di calendario da oggi a oggi + 6 inclusi (Roma). Si usa la durata in settimane dell’ultima versione pubblicata.

26/12/2026 · Windows, Next dev e Supabase locale rehab-demo. Lint e TypeScript superati. [Chromium](../../scripts/clinics/test-reception-metrics.mjs) a 1440, 820, 390 e 320 px su Aurora (8 attivi, 8 in scadenza) e Bosco (7 e 7). [SQL con rollback](../../scripts/clinics/check-reception-metrics.sql) su ieri, oggi, +6, +7, pausa e accesso tra cliniche. Superati anche i dieci [test dei permessi UI e API](../../scripts/clinics/test-permissions.mjs). Flussi di gestione di S8 invariati, scritture da interfaccia non riprovate. Nessun rilascio.

## S9-07 in locale

La home del fisioterapista mostra prima le riassegnazioni da rivedere, poi le nuove assegnazioni. La conferma di lettura resta nella scheda. Seguono le schede aperte assegnate al professionista e prive di valutazione, senza duplicare gli avvisi. Le segnalazioni cliniche sono esempi separati senza associazione ai pazienti, in attesa di FU-01. Nessuna modifica al database.

Anticipata la vista Pazienti separata per il fisioterapista. Chi ha anche il ruolo admin mantiene la directory della clinica con filtro per assegnazione. Filtri, persistenza al ritorno e revoca verificati in S9-08.

Windows, Next dev e Supabase locale rehab-demo. Lint e TypeScript superati. [Navigazione](../../scripts/clinics/test-sintesi.mjs) su cinque profili Aurora e [attività](../../scripts/clinics/test-activities.mjs) in Chromium sui quattro fisioterapisti Aurora e Bosco a 1440, 820, 390 e 320 px. Test SQL su Aurora con ruolo authenticated e rollback per prima assegnazione, trasferimento, revoca e conferma di lettura. Riassegnazione completa riprovata in S9-08. Dispositivi fisici da provare. Nessun rilascio.

## S9-08 in locale

La tab Pazienti del fisioterapista cerca per nome, email e codice breve. Il filtro distingue schede aperte e archiviate. Per il doppio ruolo resta disponibile Assegnati a me. La navigazione interna conserva in memoria ricerca, filtri e ultima scheda aperta su Storico. Un ricaricamento completo azzera le preferenze. La ricerca non entra nell’URL.

Windows, Next dev e Chromium. [Test pazienti](../../scripts/clinics/test-patients.mjs) su Aurora e Bosco con Supabase rehab-demo, larghezze 1440, 820, 390 e 320 px. Verificati ricerca, filtri, apertura da tastiera, identità, storico, ritorno da link e browser, nessun risultato e azzeramento. [Riassegnazione](../../scripts/clinics/test-reception.mjs) su rehab-clinics con account fittizi a sessioni aperte. Verificati revoca immediata lato database, scomparsa della scheda e della voce in elenco al focus simulato, risposta 404, lettura avviso e ripristino assegnazione. Le viste visibili si aggiornano anche ogni 30 secondi, intervallo non cronometrato. Nessuna migrazione o pubblicazione per S9-08.

## Decisioni aperte e limiti

- Confermare i due KPI di segreteria proposti, pazienti con percorso attivo e percorsi in scadenza entro sette giorni. Definire inclusione di oggi, pause e scadenze mancanti.
- Concordare finestra, numeratore, denominatore e assenze per aderenza e completamento. Con Fu validare priorità, recuperi e indicatori di progresso (FU-01, FU-05, FU-08). Evitare percentuali ingannevoli con campioni vuoti.
- Riservare alle fasi successive motore clinico, email di pubblicazione, PWA e seduta guidata. Dimissione simulata fino a FU-03. RET-02, LEG-01 e PIL-01 restano separati.

## Prova finale prevista

1. Admin, 2 minuti. Presentare la clinica e i conteggi operativi.
2. Segreteria, 2 minuti. Registrare e invitare Alex. Verificare l'accesso senza piano.
3. Primo fisioterapista, 3 minuti. Aprire l'assegnazione e mostrare un piano fittizio già pubblicato. Dichiarare eventuali passaggi simulati.
4. Alex, 3 minuti. Consultare seduta, calendario, progressi e percorso dal telefono.
5. Segreteria e secondo fisioterapista, 2 minuti. Trasferire la presa in carico preservando il piano. Verificare l'avviso e il diniego al primo professionista.
6. Ritorno, 2 minuti. Usare lo scenario di dimissione preparato e riattivare sulla stessa scheda.
7. Admin, 1 minuto. Distinguere risultati calcolati e anteprime commerciali.

## Verifiche

S9-01 · Integrazione locale nelle home della demo S8-10. [Test Sintesi](../../scripts/clinics/test-sintesi.mjs) su Windows con Chromium Playwright, Aurora e dati fittizi. Provati admin, segreteria, fisioterapista, paziente con piano e paziente in attesa a 1440, 820, 390 e 320 px. Controllati larghezza della pagina, altezza dei collegamenti di navigazione, attivazione da tastiera, passaggio fra sezioni e apertura delle istruzioni quando presenti. A 320 px l'indicatore di sviluppo intercettava Oggi. Disattivato sulle due istanze locali e ripetuta la prova. Superati anche i dieci casi [browser e API di S8-11](../../scripts/clinics/test-permissions.mjs) fra Aurora e Bosco.

Il menu del personale collega le sezioni della home e le pagine esistenti. La tab Pazienti è separata per il fisioterapista. La navigazione paziente utilizza il calendario e i feedback già disponibili. Per S9-09 e S9-10 restano la selezione delle sole sedute future, le viste definitive, profilo, contatti e indicatori validati. La verifica con dispositivi fisici e l'audit UX completo restano aperti.

S9-01 · Prototipo HTML autonomo su Windows, Chromium via Playwright. Tre direzioni per tre viste del personale, ciascuna con anteprima paziente, a 320, 390, 1024 e 1440 px. Cambio di vista e di stile eseguito in 36 combinazioni senza overflow orizzontale nei contenitori controllati. Ispezione visiva delle tre tavole admin a 1440 px. Restano da verificare accessibilità completa, dispositivi fisici e flussi integrati.

Per l'integrazione ripetere la matrice S8-11, verificare separazione delle cliniche, stato vuoto, errore, caricamento, tastiera, focus, contrasto, target di almeno 44 px e assenza di scorrimento orizzontale. Provare desktop, tablet e telefono. Registrare separatamente simulazione e dispositivi fisici.

### Profili per la demo locale
Solo in sviluppo su 127.0.0.1:3119 con Supabase demo 58421. Le card leggono gli account fittizi iniziali da credentials.json. Alla prima modifica salvano una copia per clinica in .s8-demo/profiles-<slug>.json, in chiaro e ignorata da Git. Usare solo account @example.test. Le modifiche riguardano le card e non cambiano gli account. Selezionare la card, poi Accedi.
Verificati su Windows con TypeScript, ESLint mirato e Chromium con clinica simulata, anche a 375 px. Provati creazione, ricarica, compilazione, modifica, eliminazione e assenza su localhost e recupero. Docker spento, autenticazione reale da verificare. Nessun rilascio.
