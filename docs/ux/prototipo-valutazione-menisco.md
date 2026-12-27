# Prototipo di raccolta dati · meniscectomia parziale

Aggiornamento tecnico del 27 dicembre: [integrazione con main, verifiche e limiti correnti](../testing/revisione-locale-2026-12-27.md). Le note del checkpoint sotto descrivono le verifiche storiche, precedenti a questa integrazione.

26 dicembre 2026 · PRO-01 · sviluppo locale su richiesta di Fulvio. Prova di interfaccia e controllo della compilazione, senza generazione di programmi. L’autorizzazione allo sviluppo non approva regole cliniche, obbligatorietà clinica, dosi o soglie.

## Dove si trova

Accedere come fisioterapista, aprire **Pazienti → scheda assegnata → Valutazioni → Apri valutazione meniscale**. La route della scheda conserva il controllo server sull’assegnazione al professionista e le policy esistenti. Il paziente non riceve la bozza. Sulle schede archiviate la compilazione è disabilitata. Le precedenti valutazioni e note rimangono nella stessa tab e conservano il loro comportamento.

L’interfaccia contiene sei passaggi: intervento, screening, protezioni, valutazione, obiettivi e riepilogo. La data della valutazione è inizializzata alla data locale di Roma; nessuna risposta clinica è preselezionata. I campi distinguono obbligatori, condizionali e facoltativi. Le etichette descrivono il contratto proposto dell’interfaccia: non attestano una nuova approvazione clinica.

## Comportamenti

- `Salva bozza` accetta anche dati incompleti. Il salvataggio avviene soltanto in `sessionStorage`, separato per professionista, clinica e scheda. Nessuna chiamata di scrittura al database, pubblicazione o modifica di piano.
- La bozza viene ripresa aprendo il modulo nello stesso contesto del browser; la sessione non offre sincronizzazione fra dispositivi o conservazione clinica. I dati della prova devono essere fittizi. Errori di lettura o scrittura della memoria vengono segnalati.
- I campi condizionali appaiono dopo la risposta pertinente. Cambiare risposta rimuove i dettagli dei rami nascosti, anche annidati. Cambiare scala del dolore cancella il valore numerico precedente; nessuna conversione NRS↔VAS.
- `Verifica completezza` mostra campi mancanti, selezioni non valide, incongruenze nelle date e informazioni da riesaminare. Ogni voce porta al campo pertinente, con focus. Le risposte sconosciute/non rilevate non diventano criteri soddisfatti.
- Su richiesta di Fulvio del 26 dicembre 2026 rimosso il campo «Riferimento della fonte e data» dal passaggio Intervento, dal riepilogo e dai requisiti di completezza. Resta la selezione della provenienza dei dati sull’intervento. Le bozze precedenti vengono rilette usando i soli campi ancora previsti dal modulo.
- La completezza non è un punteggio di recupero, rischio o appropriatezza. Procedure associate, consulti e indicazioni discordanti rimangono visibili come richieste di revisione.
- I test quantitativi e i questionari sono approfondimenti: selezionarne l’avvenuta misurazione richiede i relativi dettagli. Non viene introdotto un obbligo universale di test massimale o di hop. La necessità clinica per specifici traguardi resta da definire.
- `Annulla`, chiusura ed Escape richiedono conferma solo in presenza di modifiche; i cambiamenti alle select sono inclusi. Il focus ritorna al comando di apertura.
- Il riepilogo e la bozza salvata sono consultabili senza trasformare valori mancanti in zero o assenza. Nessuno scoring dei questionari o calcolo della simmetria è implementato.

## Anteprima senza database

Solo per un server Next in modalità **development**, attivare la variabile seguente prima dell’avvio:

```powershell
$env:REHAB_ASSESSMENT_PREVIEW = '1'
npm run dev -- --hostname 127.0.0.1 --port 3001
```

Aprire `http://127.0.0.1:3001/prova-valutazione`. La pagina usa lo stesso Workspace e lo stesso componente della tab Valutazioni, con identità fittizie. Non legge Auth o database. Le altre tab e il modulo storico di scrittura sono esclusi da questa anteprima.

In produzione, oppure senza la variabile, la route restituisce 404. La route riservata effettiva non ha nuovi bypass di autenticazione. Nessuna nuova configurazione di deploy.

## Fonti e limiti

Riferimenti della biblioteca locale: catalogo `Knowledge base/REHAB-KB/01-KNOWLEDGE-UNITS.md`, contratto `09-CONTRATTO-APP.md`, moduli di screening, valutazione, meniscectomia e ritorno alle attività. La scheda [pilota KB-01](../../knowledge-base/raw/meniscectomia/protocollo/01-CASO-PILOTA-APM.md) conserva i riferimenti condivisibili. Gli addenda Grieve del 19 novembre sono ancora proposte separate.

Gli ID pertinenti sono conservati nel modello del modulo per ciascun blocco. Su richiesta di Fulvio del 26 dicembre 2026 la riga «Riferimenti di progetto» è stata rimossa dall’interfaccia di tutti i passaggi. Non sono stati trasferiti PDF, estrazioni integrali o dati di pazienti. KU, regole e registro canonico della biblioteca restano invariati. Il controllo clinico è sospeso; questa consegna non lo riapre e non completa D11/SC09/AP04/D09. Sutura/root repair e procedure associate non ricevono regole prescrittive.

## Verifiche ripetibili

```powershell
npm run test:assessment
npm run lint
npm run typecheck
npm run build
npm run test:assessment:ui
```

I test UI dedicati avviano un server development sulla porta 3001, con sole fixture. Richiedono Chromium Playwright oppure un canale installato, ad esempio `$env:PLAYWRIGHT_CHANNEL = 'msedge'`. Non richiedono account Supabase. I test unitari usano il supporto TypeScript nativo di Node 24, senza nuove dipendenze.

## Checkpoint prima del riavvio Windows — 26 dicembre 2026

- `npm run test:assessment`: 9 test superati, inclusi mancanti/sconosciuti, rami annidati, distinzione NRS/VAS, date e bozze danneggiate.
- `npm run lint`, `npm run typecheck`, `npm run build`: superati sul codice del checkpoint. `git diff --check`: controllo di whitespace.
- Dipendenze installate con `npm ci`; lockfile invariato. Ambiente del controllo: Windows, PowerShell, Node 24.18.1, npm 11.16.0. Nessuna modifica globale all’installazione Node o Docker.
- Test browser predisposti, non completati: accesso al socket locale bloccato dal sandbox; secondo avvio con porta ancora occupata, quindi interruzione richiesta prima del riavvio. Non sono disponibili esiti di accettazione visiva/interattiva. Il controllo dei processi di prova al termine non ha rilevato processi Next/Playwright della cartella da fermare.
- Supabase locale e Docker non configurati/verificati in questa sessione. Percorso autenticato completo, permessi, archiviazione e comportamento su dispositivi rimangono da provare.
- `next dev` ha aggiunto automaticamente istruzioni gestite ad AGENTS.md e riferimenti dev a next-env.d.ts: rimossi i soli effetti generati dalla prova e ripristinati i riferimenti di produzione dalla build. Non sono nuove decisioni del progetto; un prossimo avvio dev potrà rigenerarli.
- Base Git `f6f3a98`, branch `main`, remoto `sugar-to-bite/rehab`; al fetch di avvio HEAD e origin/main coincidevano. Modifiche del prototipo salvate su disco ma non committate. Nessun push, deploy o modifica ai servizi.

Dopo il riavvio verificare `node --version`, `npm --version`, `docker version` e il funzionamento di Docker Desktop. Prima eseguire `npm run test:assessment:ui` (Chromium o canale Edge), poi predisporre Supabase locale secondo la guida del progetto e provare la tab Valutazioni con account fittizi. Non presumere approvati i criteri clinici e non eseguire pull sovrascrivendo il lavoro locale. Il progetto è compilabile; l’interfaccia non è ancora convalidata nel browser o clinicamente.

Verifica della rimozione del campo (26 dicembre 2026): 9 test del modello superati, controllo TypeScript e git diff --check riusciti. Modifica locale su main; nessun commit, push o deploy.

Verifica della rimozione della riga dei riferimenti (26 dicembre 2026): controllo TypeScript e git diff --check riusciti. Rimosso anche lo stile dedicato alla riga. L’identificativo breve della scheda resta composto dai primi otto caratteri dell’UUID assegnato dal database alla creazione della scheda.
