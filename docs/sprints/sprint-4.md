# Sprint 4 · Sedute, feedback e monitoraggio

**Chiuso tecnicamente il 22 dicembre 2026 · verifiche automatiche locali superate · nessun rilascio.** Le verifiche manuali passano al [backlog](../backlog.md) come UX-10, UX-11 e CL-01. [Sprint 5 proposto](sprint-5.md). [Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint 3](sprint-3.md)

Obiettivo: partire dalla vista Oggi, consentire al paziente di registrare ciò che ha svolto e far arrivare al fisioterapista un riscontro riferito alla prescrizione originale. Si usano i piani manuali già pubblicati. Le decisioni approvate sono riportate sotto.

## S4-A · Esecuzione della seduta

- Dalla vista Oggi mostrare gli esercizi assegnati alla data, con dosi e istruzioni della versione eseguita.
- Distinguere esercizio da compilare, completato, parziale e saltato. Consentire correzioni prima dell’invio.
- Associare la seduta alla scheda, versione e data programmata. Distinguere due piani dello stesso paziente nella stessa giornata.

**Accettazione.** Una giornata di riposo non consente l’avvio. Una revisione in bozza non cambia gli esercizi assegnati. Un piano sospeso o chiuso non consente nuove sedute. Provare due piani simultanei e il passaggio dal 31 dicembre al 1° gennaio.

## S4-B · Feedback del paziente

- Registrare difficoltà e dolore durante ogni esercizio svolto, motivo degli esercizi saltati, dolore dopo la seduta e note facoltative.
- Mostrare il riepilogo prima dell’invio e confermare la registrazione solo dopo il salvataggio. Distinguere un valore zero da una risposta mancante.

**Accettazione.** Con tre esercizi, completarne uno, eseguirne uno in parte e saltare il terzo. Bloccare l’invio senza motivo dello stop e mantenere le altre risposte. Inserire il motivo, inviare e verificare dopo la riapertura che dolore durante e dopo restino distinti.

## S4-C · Monitoraggio del fisioterapista

- Sostituire il segnaposto Feedback nella scheda paziente con storico per data, versione, dosi prescritte, esiti, note e difficoltà.
- Mostrare gli andamenti e i conteggi di sedute previste, inviate, parziali e senza riscontro. Distinguere l’assenza di feedback da una seduta dichiarata saltata.
- Mostrare il periodo e il denominatore degli indicatori. Nessun cambio automatico di fase o prescrizione.

**Accettazione.** Dopo la pubblicazione di v2 lo storico di v1 conserva gli esercizi originali. Verificare su un secondo dispositivo e confrontare i totali con un calendario noto che includa riposo, sospensione e risposte mancanti.

## S4-D · Affidabilità e isolamento

Da sviluppare insieme ai blocchi precedenti. Verificare le autorizzazioni lato database e server, il recupero dei dati non inviati dopo un’interruzione e l’unicità di ogni invio anche con richieste concorrenti.

| Prova | Risultato atteso |
|---|---|
| Doppio clic o risposta persa dopo il salvataggio | Un solo riscontro registrato e una sola voce nello storico |
| Rete interrotta prima dell’invio | Nessun falso successo. È possibile riprovare senza ricompilare i campi |
| Due fisioterapisti nello stesso studio, anche con paziente condiviso | Ognuno consulta solo i riscontri dei propri piani, anche tramite API |
| Due pazienti e tentativo di accesso tramite ID altrui | Lettura e modifica negate. Nessuna nota privata esposta |
| Pubblicazione o sospensione a seduta iniziata | Applicare la decisione concordata senza trasferire risposte su esercizi diversi |

## Decisioni approvate il 22 dicembre 2026

1. La seduta avviata resta sulla versione originale. Segnalare le nuove pubblicazioni.
2. Sospensione e chiusura interrompono la seduta. Raccogliere solo il lavoro svolto ed escludere la seduta dagli indicatori.
3. Oggi e sette giorni precedenti, con data programmata, esecuzione e invio distinte. Il calendario non si sposta.
4. Correzioni per 24 ore dal primo invio con revisioni visibili.
5. Dolore 0–10 durante ogni esercizio svolto e dopo la seduta, difficoltà 1–5, note facoltative. Motivo obbligatorio per parziale e saltato, testo obbligatorio per Altro. Validazione clinica da raccogliere.
6. Quantità parziali nelle unità prescritte, senza dettaglio per singola serie.
7. Risposte e sedute complete divise per sedute previste. Aderenza come media delle frazioni di dose per esercizio, ciascuna calcolata moltiplicando i rapporti delle quantità. Risposte assenti e omissioni valgono zero, con conteggi distinti.
8. Feedback per piano, andamento del dolore e della difficoltà, calendario e storico. Periodo predefinito 30 giorni, alternative 7, intero piano o intervallo libero.

### Quesiti originari risolti

1. **Cambio di versione.** Consentire di terminare la seduta iniziata su v1 oppure richiedere una nuova conferma su v2? Definire separatamente il comportamento dopo sospensione o chiusura.
2. **Recuperi.** Quali date passate sono compilabili? Come gestire la correzione di un invio già confermato?
3. **Questionario.** Confermare con il fisioterapista scale, campi obbligatori e quantità effettive da registrare per gli esercizi parziali.
4. **Aderenza.** Definire il peso delle sedute parziali e il trattamento dei giorni sospesi. Tenere separati tasso di risposta e completamento degli esercizi.

## Verifica di fine sprint

- Estendere i test SQL di isolamento e Playwright con sessioni distinte su desktop e mobile. Usare dati fittizi e rimuovere soltanto le fixture della prova.
- Ripetere i flussi degli sprint precedenti, le prove di rete e i controlli di accessibilità. Registrare comandi, ambiente, risultati e limiti nella scheda a fine lavoro.
- Aggiornare [scenari UX](../ux/test/README.md), backlog e roadmap. Riferimenti di partenza: [prototipo ritirato](../demo-mvp-menisco.md) e [audit](../ux/risultati/2026-12-21/audit.md).

Restano fuori dallo sprint la generazione da protocollo, gli adattamenti clinici automatici e l’utilizzo di dati reali.

## Prima verifica locale · 22 dicembre 2026

Windows, Node 24, PGlite e Supabase Docker locale, account fittizi. Migrazione applicata solo al database locale. Nessun rilascio.

- Superati `npm run lint`, `npm run typecheck`, build di produzione tramite Playwright e `npm run test:access`. Le prove SQL coprono tre esiti, sette giorni inclusi, futuro escluso, scadenza, sospensione, chiusura, revisioni, invio ripetuto e isolamento.
- `npm test` ha superato 20 prove su 24. Dopo la correzione del selettore della difficoltà, `npm test -- --grep "piani manuali"` ha superato le quattro rimanenti in Chromium a 360, 390, 1366 e 1920 px. Provati focus sul motivo mancante, ricaricamento, dolore zero, nuova pubblicazione, rete offline, nuovo tentativo e storico v1 dalla sessione del professionista.
- [Scenario UX-10S](../ux/test/sedute.md). Alla prima verifica restavano da provare richieste simultanee reali, perdita della risposta dopo commit, confronto dei tre indicatori con un calendario indipendente, due piani contemporanei, cambio anno per le sedute, telefono fisico, lettore di schermo e validazione del fisioterapista.

### Scelte applicative e limiti

Il calendario considera le date dalla pubblicazione, con stato a fine giornata in Europe/Rome e precedenza alle sedute già iniziate. La data effettiva è compresa fra quella prevista e oggi. Le bozze sopravvivono al ricaricamento nella stessa scheda tramite sessionStorage. La sospensione è immediata sul database. A dialogo aperto il client controlla ogni dieci secondi e al ritorno del focus, quindi l'avviso può tardare, soprattutto senza rete.

## Verifiche integrative · 22 dicembre 2026

Ambiente locale Windows, Node 24, PGlite e Supabase Docker, base Git `d4439b1b` con modifiche locali. Nessun dato reale. Queste prove aggiornano l'elenco delle verifiche residue riportato sopra.

| Prova | Evidenza |
|---|---|
| Calendario indipendente | Dal 29 dicembre 2025 al 4 gennaio 2026, una completa, un riposo, una metà dose il 31, una saltata il 1°, una sospesa, una senza risposta e una interrotta. Il calendario in Europe/Rome esclude riposo e sospensione e gli indicatori escludono l’interruzione. |
| Indicatori | Il codice usato dal monitoraggio restituisce 3/4 risposte (75%), 1,5/4 esercizi equivalenti (37,5%, visualizzato 38%) e 1/4 sedute complete (25%). Su una seduta mista restituisce 1,5 esercizi su 3. |
| Risposta persa | Playwright lascia completare la richiesta, scarta la risposta e verifica attraverso un secondo client autenticato che esista già un invio. Al nuovo tentativo resta un'unica revisione. |
| Concorrenza | Due avvii paralleli, sei invii identici in parallelo e due correzioni diverse sulla stessa revisione. Un primo invio, una sola correzione accettata, l’altra respinta perché superata. |
| Due piani | Due autori e un paziente nello stesso studio, nella stessa data. Il secondo autore vede solo la propria seduta e lo storico del primo piano resta invariato. |

### Esito tecnico

Superati lint, TypeScript, build di produzione locale e `npm run test:access`. Per Playwright 20 prove di regressione superate con `npm test` e 4 flussi integrati superati dopo le correzioni con `npm test -- --grep "piani manuali"` (Chromium, 360, 390, 1366 e 1920 px). Totale 24 prove distinte, in esecuzioni separate.

Corretto il focus all'apertura, al riepilogo e al ritorno da Esc. Provati Tab, apertura con Invio, blocco sul motivo mancante, filtri di periodo, date invertite e assenza di scorrimento orizzontale nei punti controllati. I test su browser distinti usano lo stesso computer.

### Verifiche manuali trasferite al backlog

Completare le tre voci della [checklist manuale](../ux/test/sedute.md#verifiche-manuali-per-la-chiusura). L’emulazione mobile e i controlli del focus non attestano l’usabilità su un telefono fisico o con un lettore di schermo. La validazione clinica è riservata al fisioterapista. Nessun rilascio effettuato.

### Simulazione della checklist A–C · 22 dicembre 2026

Sul server dell’app all’indirizzo Wi-Fi del PC, due contesti Chromium separati (paziente touch emulato 390×844, professionista 1366×768), tre studi temporanei con tre esercizi ciascuno, rimossi a fine prova. Entrambi i contesti giravano sullo stesso PC.

- A superata in simulazione. Motivo mancante, ricaricamento e ripresa con zero, pubblicazione v2 e avviso a dialogo aperto, riepilogo v1, invio offline e nuovo tentativo, 100% di risposta, 50% di aderenza, 0% di completamento, correzione e confronto delle due note.
- B superata in simulazione. Avviso circa 9,8 secondi dopo la chiusura del dialogo di conferma sul PC. Istruzioni nascoste, invio della seduta interrotta e tre indicatori senza denominatore mostrati come trattini.
- C superata per i controlli automatizzabili. Dopo Annulla il focus torna al pulsante, ora denominato Riprendi seduta. Nell’albero di accessibilità compaiono i campi obbligatori. Le etichette Esito, Dolore durante e Motivo si ripetono per esercizio. Verificare con lettore reale se si riconosce l’esercizio anche passando direttamente tra campi.

Restano aperte le prove fisiche e la revisione del fisioterapista descritte nella checklist.
