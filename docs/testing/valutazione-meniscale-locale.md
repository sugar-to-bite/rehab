# Compilazione della valutazione meniscale senza salvataggio

26 dicembre 2026 · PRO-01 / primo strumento per E2E-01 · base `f6f3a98` con prototipo locale non committato. Usa il modulo meniscale esistente e non modifica contenuti o regole cliniche. Tutte le risposte del caso sono simulate e contrassegnate come TEST nei testi.

## Paziente e fisioterapista

Scheda **Andrea Test Playwright**, codice `041c3b98`, in **Studio Aurora**. È la stessa scheda fittizia preparata dallo [script del piano](piano-paziente-locale.md), senza account paziente collegato. Il fisioterapista è l'account `therapist` in `.local-accounts.json`, attualmente `fisio-26129e44-fb26-42f2-a707-6df527d5dd7a@example.test`. Nessuna password nel codice. Se la scheda non esiste, il test si ferma senza creare pazienti o modificare dati.

## Avvio con browser visibile

Da `C:/Users/39345/Documents/GitHub/rehab`, con Next e Supabase locale già attivi:

```powershell
npm run demo:assessment:local
```

Accede con il fisioterapista locale, apre la scheda → **Valutazioni → Apri valutazione meniscale**, compila i cinque passaggi, esegue **Verifica completezza** e apre **Rileggi tutte le risposte**. Compila tutti i 61 campi visibili del caso, inclusi facoltativi e dettagli condizionali applicabili. Le date sono relative al giorno della prova. Le alternative incompatibili con le risposte scelte rimangono nascoste: non si forza la compilazione di rami esclusi. Il questionario è dichiarato non somministrato, con motivazione, senza inventare versione o punteggi.

Il browser arriva direttamente alla pausa sul riepilogo, prima di **Salva bozza**. Puoi controllare i passaggi e i valori. **Resume termina il test e chiude il browser senza salvare**: non esiste un comando di salvataggio dopo la pausa. Chiudendo la finestra si perdono i dati compilati. Un eventuale salvataggio premuto manualmente dall'utente resta un'azione dell'utente; il modulo attuale salva solo in sessionStorage.

Per il controllo automatico senza finestra e senza pausa:

```powershell
npm run test:assessment:local
```

La configurazione `playwright.intake.config.ts` riusa browser e limiti locali di `playwright.plan.config.ts`; non avvia un secondo server. Predefiniti: `http://localhost:3000`, Edge. Per Chrome installato: `$env:PLAYWRIGHT_CHANNEL = 'chrome'`; per un'altra porta locale: `$env:REHAB_TEST_URL = 'http://localhost:3001'`. Nessun indirizzo online ammesso; `.env.local` deve puntare a Supabase `http://127.0.0.1:56321`.

## File e controlli

- `local-tests/valutazione-meniscale.spec.ts`: scenario, controllo della scheda e pausa, senza comandi di salvataggio.
- `local-tests/fixtures/valutazione-meniscale.ts`: risposte fittizie per ciascun passaggio.
- `local-tests/pages/valutazione-meniscale.ts`: navigazione e compilazione attraverso i controlli dell'interfaccia, usando i loro attributi `name`.
- Riutilizza soltanto accesso e apertura scheda da `local-tests/pages/piano-paziente.ts`; non esegue la compilazione del piano.

Per ogni passaggio verifica corrispondenza tra campi visibili e fixture, e ogni valore inserito. Il riepilogo deve confermare la completezza, senza campi non compilati o richieste di verifica per questo caso. Prima della pausa verifica anche che la memoria delle bozze sia invariata e che durante la compilazione non siano partite richieste di scrittura. Non inietta risposte nello storage o nello stato React.

Risultati in `test-results/assessment-local/`, esclusi da Git, con riepilogo dell'identità del caso. Screenshot solo in caso di errore, senza video o trace. Nessuna nuova installazione, modifica all'app, generazione del programma o pubblicazione. Dopo il cambio struttura di Federico confrontare fixture, adattatore e lettura della scheda con il nuovo codice e ripetere il collaudo.

## Verifiche eseguite

Windows, PowerShell, Node 24, Edge headless, Next development e Supabase locali. `npm run test:assessment:local`: **1 test superato in 12,0 secondi**, 61 campi compilati, riepilogo completo, memoria bozze invariata e nessuna richiesta di scrittura nella compilazione. TypeScript, ESLint sui nuovi file e `git diff --check` superati. Non eseguita una nuova build perché il lavoro riguarda test e documentazione. Nessun commit, push o deploy; il controllo clinico resta separato.

Avviato anche `npm run demo:assessment:local` con Edge visibile: raggiunta la pausa sul riepilogo con tutti i 61 campi del caso compilati e senza salvataggio. Browser lasciato aperto per il controllo dell'utente; il processo in pausa non è riportato come test terminato.
