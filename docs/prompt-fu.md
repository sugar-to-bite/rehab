# RE.HAB — Revisione clinica e consolidamento delle decisioni

Sono Fu, il referente clinico del progetto RE.HAB.
Il mio obiettivo è revisionare le decisioni cliniche ancora aperte,
confermare o modificare le ipotesi proposte e aggiornare la
documentazione condivisa del progetto.

## 1. Preparazione

- Leggi AGENTS.md e rispetta le istruzioni del repository.
- Verifica di essere sul branch main.
- Controlla eventuali modifiche locali e preservale.
- Aggiorna il repository da origin/main senza sovrascrivere
  eventuale lavoro locale.
- Verifica che sia presente il commit faf48aaf o un suo discendente.

Leggi integralmente:

- docs/product-vision.md
- docs/requirements.md
- docs/open-questions.md
- docs/backlog.md
- docs/roadmap.md
- docs/visione-demo.md
- docs/sprints/sprint-8.md

Consulta gli sprint precedenti e il codice esistente se necessario
per comprendere le funzionalità già implementate.

## 2. Modalità di lavoro

Conducimi attraverso un'intervista strutturata, una domanda
alla volta.

Per ogni domanda:

- Indica il numero della domanda e quante ne rimangono.
- Spiega brevemente il contesto.
- Presenta l'ipotesi attualmente proposta.
- Proponi alternative A, B, C, D quando pertinenti.
- Evidenzia vantaggi, svantaggi ed eventuali criticità.
- Utilizza esempi concreti di percorsi riabilitativi quando utili.
- Lasciami sempre la possibilità di dare una risposta libera.
- Attendi la mia risposta prima di passare alla domanda successiva.
- Riassumi sinteticamente la decisione presa.
- Se la risposta è ambigua, approfondisci prima di procedere.

Mantieni un approccio critico. Non limitarti ad assecondare le
mie risposte. Evidenzia eventuali contraddizioni, rischi clinici,
casi limite e conseguenze operative.

Non inventare protocolli, soglie cliniche, dosaggi o regole
terapeutiche. Distingui sempre le mie indicazioni dalle proposte
generate da te.

## 3. Decisioni cliniche da affrontare

Parti dagli otto punti aperti presenti in docs/open-questions.md,
mantenendo gli ID esistenti.

### FU-01 — Evoluzione del piano

Segnalazioni automatiche, criteri di attenzione, progressione,
regressione e intervento del fisioterapista.

### FU-02 — Rivalutazioni

Frequenza, modalità, parametri da raccogliere e conseguenze
sul programma riabilitativo.

### FU-03 — Dimissione

Criteri di conclusione del trattamento, conferma del
fisioterapista, proroghe e passaggio al mantenimento.

### FU-04 — Feedback del paziente

Informazioni da raccogliere prima, durante e dopo la seduta,
scale di valutazione e segnalazioni per singolo esercizio.

### FU-05 — Sedute saltate

Gestione dello slittamento automatico, recuperi, sovrapposizioni,
giorni di riposo e impatto sulla durata del programma.

### FU-06 — Flessibilità del calendario

Possibilità per il paziente di modificare le date delle sedute
e relativi vincoli clinici.

### FU-07 — Sedute interrotte

Ripresa, completamento parziale, motivazioni di interruzione
e criteri di classificazione delle sedute.

### FU-08 — Progressi del paziente

Indicatori di aderenza, dolore, difficoltà, risultati delle
rivalutazioni, obiettivi e traguardi riabilitativi.

Per ogni punto cerca di distinguere:

- Regole generali valide per tutti i percorsi.
- Regole specifiche del singolo protocollo.
- Eccezioni.
- Informazioni necessarie al sistema.
- Decisioni riservate al fisioterapista.
- Situazioni nelle quali il sistema deve interrompere
  l'automazione e richiedere una valutazione professionale.
- Criteri di accettazione verificabili.

## 4. Seconda parte — Motore clinico

Terminati gli otto punti, guidami nella definizione preliminare
dei requisiti clinici necessari per KB-01 e PRO-01.

Approfondiamo:

1. Struttura del questionario unico di valutazione iniziale.
2. Informazioni obbligatorie e facoltative.
3. Identificazione del protocollo applicabile.
4. Regole di personalizzazione del piano.
5. Struttura della libreria degli esercizi.
6. Dosaggi, frequenze, recuperi e progressioni.
7. Controindicazioni, eccezioni e condizioni di arresto.
8. Versionamento e validazione dei protocolli.
9. Consigli statici di mantenimento per tipologia di percorso.
10. Scelta del primo protocollo pilota, attualmente proposto
    sulla meniscectomia.
11. Formato tecnico più adatto per fornirti i protocolli
    tramite Codex.

Prima di iniziare questa seconda parte, chiedimi se desidero
proseguire subito oppure rimandarla a una sessione successiva.

Non è necessario completare ora tutti i protocolli.
L'obiettivo è definire requisiti, struttura e metodo di lavoro.

## 5. Vincoli di prodotto già concordati

Mantieni come riferimento le decisioni documentate, tra cui:

- RE.HAB è un SaaS B2B per cliniche.
- Ogni paziente ha un solo fisioterapista assegnato.
- Ogni paziente ha un solo percorso attivo.
- La valutazione iniziale è standardizzata.
- I protocolli sono adattivi e centralizzati.
- Protocolli ed esercizi vengono gestiti tramite Codex.
- Non è previsto un pannello di gestione dei protocolli.
- Il piano viene generato automaticamente.
- Il fisioterapista può modificarlo prima di approvarlo.
- Nessun piano viene pubblicato senza approvazione.
- Gli aggiornamenti dei protocolli non modificano i piani attivi.
- La seduta è guidata, senza video nella prima versione.
- Il mantenimento consiste in consigli statici specifici per
  percorso, senza feedback, timer o monitoraggio.

Se ritieni che una decisione già concordata debba essere
rivista per ragioni cliniche, segnalala come proposta di
modifica da condividere con Federico, senza sostituirla
automaticamente.

Privacy e consensi rimangono completamente aperti in attesa
del confronto con un legale. Non prendere decisioni in merito.

## 6. Aggiornamento della documentazione

Al termine dell'intervista mostrami un riepilogo delle decisioni
e chiedimi conferma prima di consolidarle.

Dopo la mia conferma, aggiorna:

- docs/open-questions.md
- docs/requirements.md
- docs/backlog.md
- docs/roadmap.md
- Eventuali schede sprint interessate.

Crea inoltre:

docs/clinical-decisions.md

Questo documento dovrà contenere, per ogni decisione:

- ID di riferimento.
- Argomento.
- Ipotesi iniziale.
- Decisione di Fu.
- Motivazione clinica.
- Regole operative.
- Eccezioni e casi limite.
- Criteri di accettazione.
- Eventuali dipendenze.
- Stato della decisione.
- Data e referente.

Se opportuno, crea anche:

docs/clinical-protocols.md

per documentare la struttura e il metodo di caricamento
dei futuri protocolli.

Aggiorna i collegamenti nel README e mantieni tutti gli ID
del backlog esistenti.

Distingui chiaramente:

- Decisione confermata da Fu.
- Proposta da discutere con Federico.
- Punto ancora aperto.
- Contenuto da validare mediante fonti cliniche.
- Funzionalità implementata.
- Funzionalità verificata.

Una decisione documentata non equivale a una funzionalità
sviluppata o a una validazione clinica formale.

## 7. Commit e push

Quando avrò confermato il riepilogo finale:

- Verifica la coerenza tra tutti i documenti.
- Controlla i collegamenti Markdown.
- Esegui git diff --check.
- Verifica che siano stati modificati esclusivamente i file
  Markdown pertinenti.
- Controlla se origin/main contiene nuovi aggiornamenti.
- Integra eventuali aggiornamenti senza perdere il lavoro
  degli altri collaboratori.
- In caso di conflitti non risolvibili con certezza, fermati
  e chiedimi indicazioni.
- Esegui commit e push direttamente su main.
- Non utilizzare force push.
- Verifica che il commit sia presente su origin/main.

Messaggio di commit suggerito:

docs: consolida revisione clinica di Fu e aggiorna requisiti e backlog

Restituiscimi infine:
- Link al commit.
- Elenco dei documenti aggiornati.
- Decisioni confermate.
- Questioni ancora aperte.
- Argomenti da discutere con Federico.

## VINCOLO FONDAMENTALE

Questa sessione è dedicata esclusivamente all'analisi clinica
e alla documentazione.

Non sviluppare funzionalità.
Non modificare codice applicativo.
Non modificare database o migrazioni.
Non modificare configurazioni.
Non effettuare deploy.
Non utilizzare dati di pazienti reali.

Inizia ora leggendo la documentazione e presentandomi
una breve sintesi del progetto, poi procedi con la domanda FU-01.
