# Compilazione automatica di un piano in locale

26 dicembre 2026 · prima automazione su richiesta di Fulvio · base `f6f3a98`, con prototipo locale non committato. Il flusso coperto è il piano manuale attuale di S3. Non genera un programma dalla valutazione meniscale e non applica regole cliniche.

## Caso e account

- Studio: `first` in `.local-accounts.json`, attualmente **Studio Aurora**.
- Fisioterapista: account `therapist` dello stesso file, attualmente `fisio-26129e44-fb26-42f2-a707-6df527d5dd7a@example.test`, ID `5428bbb4-9cd7-4c0a-b477-aed8d804d672`. Non ha un nome anagrafico configurato; l'app usa il proprio fallback. Nessuna credenziale è incorporata nello script.
- Paziente: **Andrea Test Playwright**, email fittizia `andrea.piano.playwright@example.test`. È una scheda dedicata creata dal fisioterapista, senza account paziente collegato. Non è il paziente preesistente degli account locali.
- Due esercizi segnaposto `TEST Playwright · movimento A/B`, dosi fittizie, due settimane, giorni relativi alla data di esecuzione. Non sono indicazioni terapeutiche.

## Esecuzione

Aprire PowerShell nella copia app `C:/Users/39345/Documents/GitHub/rehab`. Servono dipendenze installate, Supabase locale già attivo, `.env.local` e `.local-accounts.json` predisposti secondo la guida degli account. Il test richiede `SUPABASE_URL=http://127.0.0.1:56321` e un account fisioterapista `@example.test`.

Riutilizza l'app **già avviata** su `http://localhost:3000`. Non avvia un secondo server e non interrompe quello aperto in Chrome. Se necessario avviare prima `npm run dev` in un altro terminale. Per un'altra porta locale impostare `$env:REHAB_TEST_URL = 'http://localhost:3001'`; non sono ammessi indirizzi online.

```powershell
npm run test:plan:local
```

Il browser predefinito è Edge, già disponibile sul PC. Per Chrome installato:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'chrome'
npm run test:plan:local
```

Per vedere la compilazione senza fermate:

```powershell
npm run test:plan:local -- --headed
```

Per controllare e modificare il piano compilato prima del salvataggio:

```powershell
$env:REHAB_PLAN_INSPECT = '1'
npm run demo:plan:local
Remove-Item Env:REHAB_PLAN_INSPECT
```

L'Inspector parte in pausa: scegliere **Resume** per eseguire il test. Una seconda pausa avviene a compilazione terminata. Con **Resume** lo script salva la bozza e completa i controlli; chiudendo il test prima del salvataggio il piano compilato non viene conservato. Non premere manualmente Salva durante la pausa se si vuole completare il test automatico.

## Risultato e ripetizione

Accede attraverso l'app, trova o crea la scheda dedicata, crea i soli esercizi segnaposto mancanti e compila obiettivo, fase, data iniziale, precauzioni, dosi e calendario. Salva con **Salva bozza**, ricarica e verifica nel database i valori salvati, i giorni e l'assenza di pubblicazione. Le API Supabase sono usate per identificazione e lettura; tutte le scritture passano dall'interfaccia.

La scheda, gli esercizi e la bozza restano nel database locale per le prove successive. Ogni esecuzione riusa la stessa scheda e la stessa bozza e reimposta i valori del caso, senza duplicarli. Si ferma se la scheda è archiviata o collegata, oppure contiene piani aggiuntivi, pubblicati o con un obiettivo diverso. Non riattiva schede, non invia inviti/email, non seleziona la verifica clinica e non pubblica piani.

Il terminale stampa paziente, account fisioterapista, studio, ID scheda e URL risultante. Lo stesso riepilogo è allegato ai risultati locali; screenshot solo in caso di errore, senza video o trace. `test-results/` è esclusa da Git. Nessuna installazione o modifica a servizi online.

## File e aggiornamento dopo il push di Federico

| File | Contenuto |
| --- | --- |
| `playwright.plan.config.ts` | Server locale esistente, browser, timeout e risultati |
| `local-tests/fixtures/piano-paziente.ts` | Identità fittizia e dati del piano |
| `local-tests/pages/piano-paziente.ts` | Comandi, etichette e navigazione dell'interfaccia attuale |
| `local-tests/piano-paziente.spec.ts` | Scenario, letture Supabase e verifiche finali |

I file sono separati dalle suite preesistenti e non modificano componenti applicativi. I comandi npm sono aggiunti a `package.json`; il lockfile non cambia. Dopo il push di Federico preservare prima le modifiche locali e confrontare il remoto: non fare pull assumendo il checkout pulito. Se cambiano solo testi/navigazione, aggiornare l'adattatore; se cambiano schema, ruoli, API o formato del piano, aggiornare anche lo scenario e le letture Supabase. L'automazione resta legata al contratto attuale e richiede un nuovo collaudo.

Preparazione locale su `main`, senza commit, push o deploy. Non completa E2E-01, S8-10 o la verifica clinica. Esito del collaudo riportato sotto al termine delle prove.

## Collaudo eseguito

- Windows, PowerShell, Node 24.18.1, npm 11.16.0, Edge in modalità headless, Next development già attivo sulla porta 3000 e Supabase locale sulla 56321.
- Prima esecuzione completa riuscita: 1 test superato in 9,4 secondi, dopo la correzione dei selettori di settimane e note ripetute. Scheda e due esercizi creati attraverso l'app; verificato il salvataggio del piano con due settimane, dosi in ripetizioni/durata e giorni corretti, dopo il ricaricamento.
- Seconda esecuzione riuscita: 1 test superato in 10,8 secondi sulla stessa scheda `041c3b98-cb6c-4a41-b765-f356458db62b`; ancora un solo piano con una versione non pubblicata. Confermato il riutilizzo delle fixture e della bozza.
- `npm run typecheck`, ESLint sui nuovi file, elenco test dedicato e `git diff --check`: riusciti. Nessuna modifica applicativa introdotta da questo script; le modifiche del prototipo già presenti sono conservate. Non eseguita una nuova build, perché il lavoro riguarda soltanto test e documentazione.
- Modalità con finestra visibile/Inspector e canale Chrome predisposte, non collaudate interattivamente in questa sessione. Nessuna verifica su telefono reale o della futura struttura dell'app.

Aprire la scheda da Studio Aurora come il fisioterapista indicato, oppure usare [l'indirizzo locale della scheda](http://localhost:3000/area/e912f3d8-5b9a-4f0e-aff7-a6369d4928c4/pazienti/041c3b98-cb6c-4a41-b765-f356458db62b) dopo l'accesso. Il test usa una sessione browser separata da Chrome dell'utente.
