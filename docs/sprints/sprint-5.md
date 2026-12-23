# Sprint 5 · Modelli personali di piano

**Chiuso tecnicamente il 22 dicembre 2026 · verificato in locale · nessun rilascio.** [Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint 4](sprint-4.md)

Le verifiche manuali UX-12 e UX-13 restano nel [backlog](../backlog.md). [Sprint 6 proposto](sprint-6.md).

## Obiettivo

Permettere a un fisioterapista di riutilizzare una struttura di esercizi su schede diverse, senza trasferire informazioni del paziente. La duplicazione dello Sprint 3 parte dallo storico della singola scheda. Il database prevede già l’origine `template` per le versioni dei piani.

La [raccolta sulla meniscectomia](../../knowledge-base/raw/meniscectomia/README.md) locale è in attesa dei documenti. KB-01 e PRO-01 rimangono separati. Il flusso è verificabile con dati fittizi, senza importare protocolli o automatizzare decisioni cliniche.

## Funzionalità e criteri di accettazione

| ID | Funzionalità | Criterio di accettazione |
|---|---|---|
| S5-A | Libreria personale per studio | Creare, cercare per nome e selezionare un modello. Un collega, un paziente e lo stesso autore in un altro studio non possono leggerlo né modificarlo tramite interfaccia o API. |
| S5-B | Creazione da zero o da piano pubblicato | Salvare esercizi della libreria, dosi e giorni relativi. Partendo da un piano, richiedere un nome nuovo e ricavare i testi dalla libreria. Escludere dati identificativi, date, campi liberi della prescrizione e riscontri. |
| S5-C | Applicazione alla scheda | Mostrare anteprima, data di inizio ed eventuali differenze. Creare una bozza modificabile senza sovrascrivere bozze esistenti. Solo la pubblicazione esplicita dopo verifica rende il piano visibile. |
| S5-D | Versioni e archivio | Conservare origine e versione del modello nel piano. Modifiche o archiviazione non alterano bozze, piani pubblicati, sedute o storico. |

## Decisioni approvate

1. Priorità ai modelli riutilizzabili. Proseguire la raccolta clinica in parallelo e anticipare ACC-01 se diventa prioritario il pilot.
2. Proprietà personale limitata allo studio corrente. Rinviare la condivisione.
3. Creazione da zero o da versione pubblicata. Il comando Duplica nello storico rimane invariato.
4. Copiare solo struttura, riferimenti agli esercizi della libreria e dosi numeriche. Richiedere la compilazione dei testi specifici, incluso il carico libero, nella scheda di destinazione.
5. In caso di libreria modificata, mostrare differenze e richiedere conferma. Se un esercizio manca, richiederne sostituzione o rimozione.
6. Ricalcolare le date dalla partenza scelta mantenendo gli intervalli. Con un piano attivo proporre una revisione solo dopo conferma. Bloccare l’applicazione su piano sospeso o in presenza di una bozza.
7. Creare una nuova versione a ogni modifica salvata e consentire archiviazione e ripristino. Nessun aggiornamento retroattivo.

## Piano di verifica

- SQL e API con due studi, due fisioterapisti e un paziente condiviso. Provare accessi incrociati e due modifiche simultanee.
- Playwright desktop e mobile con due schede fittizie. Inserire testi distintivi nella prima e verificarne l’assenza nel modello e nella seconda. Verificare anteprima, tastiera, annullamento e pubblicazione.
- Provare il passaggio di anno, una libreria modificata, un esercizio mancante, una bozza già presente e l’archiviazione dopo una seduta inviata.
- Ripetere le regressioni degli sprint precedenti, lint, TypeScript e build. Registrare ambiente, esiti, limiti e stato del rilascio.

## Implementazione locale

- S5-A e S5-B. Libreria in **Modelli personali** nello studio e **Modelli** nella scheda. L’editor condivide dosi e programmazione con i piani manuali. **Salva come modello** opera sulla versione pubblicata e richiede un nome esplicito. Testi, note, precauzioni e carichi della scheda non vengono importati nel modello.
- S5-C. **Piano → Crea piano da modello** richiede obiettivo e data. Mostra le differenze tra le istruzioni archiviate e quelle attuali e consente di sostituire o rimuovere riferimenti mancanti. Il database confronta l’anteprima con la libreria prima di creare una bozza. Per pubblicare, aprire **Modifica**, indicare la fase, personalizzare il piano e confermare la verifica.
- S5-D. Le versioni sono distinte e la provenienza è memorizzata per piano e numero di versione. Il salvataggio di una bozza può cambiare il suo identificativo tecnico senza perdere tale riferimento. Il paziente vede soltanto il contenuto pubblicato. L’archiviazione è reversibile.

[Scenari UX-12](../ux/test/modelli.md) · [Migrazione locale](../../supabase/migrations/20261222095442_personal_templates.sql)

## Verifiche locali

22 dicembre 2026, Windows, Node 24, PGlite e Supabase Docker locale, base Git `d4439b1b` con modifiche locali. Migrazione applicata al solo database di prova.

- `npm run test:access` superato. Controllati i permessi di paziente, collega e autore abilitato in due studi. Provati accesso diretto negato, bozza esistente, sospensione, conferma di revisione, esercizio mancante e sostituzione, versione di origine dopo salvataggio e pubblicazione.
- `npm test` con build locale di produzione, 28/28 test superati in Chromium su 360, 390, 1366 e 1920 px. Inclusi creazione da zero, copia tra due schede senza campi privati, differenze di libreria, passaggio di anno, ricerca, archiviazione e ripristino dopo feedback, aggiornamenti concorrenti con rifiuto della seconda scrittura e regressioni S1–S4.
- `npm run lint` e `npm run typecheck` superati. La cartella locale esclusa da Git con credenziali fittizie e strumenti manuali dello Sprint 4 è esclusa anche dal lint.
- Server Wi-Fi riavviato con la build aggiornata. Controllati nel browser sul PC a 360 px accesso del professionista, annullamento senza salvataggio e assenza dei modelli nell’area paziente.
- Limiti. Dispositivi mobili emulati, dati fittizi, nessuna verifica con lettore di schermo fisico. Il nome del modello e i testi della libreria sono inseriti dal professionista, che deve evitare riferimenti personali. Nessun rilascio remoto o importazione clinica.
