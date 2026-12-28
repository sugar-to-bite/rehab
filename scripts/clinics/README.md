## Database MVP

Usare solo supabase/migrations per le modifiche allo schema. La migrazione 20261226150311 raccoglie i dodici passaggi S8 e S9 per installazioni pulite. Gli ambienti locali già aggiornati la saltano. La versione 20261226150436 registra il popolamento storico online senza copiare account o segreti. Il reset descritto sotto riguarda solo Docker locale.

## S9-04

Con setup.ps1 -Demo e la demo S8-10 avviata, provare le due dashboard sui dati iniziali. Il controllo SQL usa le sessioni admin appena create e annulla le modifiche della prova. Il test permessi copre anche la nuova funzione di aggregazione.

```powershell
node scripts/clinics/test-dashboard.mjs --preview
Get-Content scripts/clinics/check-dashboard.sql -Raw -Encoding utf8 | docker exec -i supabase_db_rehab-demo psql -X -U postgres -v ON_ERROR_STOP=1
node scripts/clinics/test-permissions.mjs
```

## S9-03

Caricare le migrazioni locali con setup.ps1 per ciascuna istanza, usando -Demo per rehab-demo. Aurora e Bosco hanno recapiti fittizi distinti, ricreati anche dal ripristino della demo. Le altre cliniche partono con una scheda vuota. I collegamenti sono esterni. Non usare dati reali.

Dopo le sessioni S8-11 nella demo iniziale, eseguire i test da PowerShell. Il primo annulla le modifiche, il secondo modifica temporaneamente gli orari di Aurora e li ripristina. Evitare modifiche concorrenti durante il test.

```powershell
Get-Content scripts/clinics/check-contacts.sql -Raw -Encoding utf8 | docker exec -i supabase_db_rehab-demo psql -X -U postgres -v ON_ERROR_STOP=1
node scripts/clinics/test-contacts.mjs --preview
```

## S9-02

Il nome è quello di practices. RE.HAB associa allo slug una voce in [clinic-brands.json](../../lib/clinic-brands.json). Usare colori esadecimali a sei cifre e tracciati SVG su una griglia 48 × 48. Il campo ink è lo sfondo scuro, action il colore primario, tint il fondo chiaro, accent il colore del simbolo e dei titoli sullo sfondo scuro. Il tracciato detail è bianco. Verificare sempre i contrasti dopo una modifica. Riavviare start.mjs per ricaricare il webhook Mailpit.

Con la demo S8-10 attiva, eseguire `node scripts/clinics/test-brand.mjs --preview`. Il test apre le due aree paziente, deposita due messaggi di esempio in Mailpit su 58424 e salva le anteprime in .s8-demo. I codici di esempio non attivano account. Per provare l'invio con attivazione usare test-invites.mjs su rehab-clinics come descritto sotto.

## S8-11

Per verificare i permessi servono la demo S8-10 già avviata e le assegnazioni iniziali di paziente1 in entrambe le cliniche. I comandi seguenti non ripristinano i dati. Usare un terminale PowerShell dedicato.

```powershell
. ./scripts/clinics/setup.ps1 -Demo
node scripts/clinics/test-permissions.mjs
if ($LASTEXITCODE) { throw 'Controlli browser e API falliti' }
Get-Content scripts/clinics/check-permissions.sql -Raw -Encoding utf8 | docker exec -i supabase_db_rehab-demo psql -X -U postgres -v ON_ERROR_STOP=1
if ($LASTEXITCODE) { throw 'Controlli SQL falliti' }
```

Il primo test apre sessioni reali separate in Chromium e via API per admin, segreteria, fisio1, fisio2 e paziente1 in entrambe le cliniche. Usa privilegi di servizio solo per individuare gli account e le schede di prova. Il secondo esegue le operazioni applicative come authenticated con gli identificativi delle sessioni appena create. Verifica entrambe le direzioni e annulla le modifiche con rollback. Le sessioni di login restano registrate.

Per le prove complementari di doppio ruolo, attivazione, revoca e cambio a browser aperti usare l'istanza rehab-clinics e le istruzioni S8-01 e S8-02 più sotto. Vedere la [matrice dei permessi](../../docs/sprints/sprint-8.md#s8-11-in-locale).

## S8-10

Demo separata su Windows con Docker Desktop e container Linux. Dalla radice del repository, in un terminale PowerShell dedicato, preparare l'istanza e avviare l'app. Omettere il comando reset-demo se si vuole conservare una prova precedente su questa demo.

```powershell
. ./scripts/clinics/setup.ps1 -Demo
node scripts/clinics/reset-demo.mjs
node scripts/clinics/start.mjs
```

Per ripristinare a server avviato, in un altro terminale basta eseguire i due comandi seguenti. **Si perdono tutte le modifiche della demo**, incluse le sessioni e la posta Mailpit demo. Il database viene sostituito in transazione, la posta viene svuotata separatamente. Se la pulizia della posta fallisce, ripetere dopo avere verificato Mailpit. Le prove su rehab-clinics restano separate.

```powershell
$env:SUPABASE_URL = 'http://127.0.0.1:58421'
node scripts/clinics/reset-demo.mjs
```

Rientrare dalla [Clinica Aurora](http://127.0.0.1:3119/area/clinica/aurora) o dalla [Clinica Bosco](http://127.0.0.1:3119/area/clinica/bosco). Gli indirizzi terminano in `@example.test`. Le password locali in `.s8-demo/credentials.json` hanno chiavi come `aurora-segreteria`. Sono diverse per clinica e restano stabili ai ripristini. Non condividere il file.

Nel riquadro **Profili demo** scegli un utente e premi **Accedi**. Usa i link esatti qui sopra con `127.0.0.1:3119`. Il selettore è disponibile solo in sviluppo con Supabase demo locale. Le modifiche alle schede restano sul PC e non cambiano gli account o i permessi.

| Clinica | Operatori | Pazienti attivi | Dimessi | In attesa |
|---|---|---|---|---|
| Aurora | admin, segreteria, fisio1–3 | paziente1–8 | paziente9–10 | paziente11–15 |
| Bosco | admin, segreteria, fisio1–2 | paziente1–7 | paziente8–10 | paziente11–15 |

### S9-11 · Storico dimostrativo

Per una verifica senza modifiche alla demo eseguire `node scripts/clinics/test-history.mjs` dalla radice. Il test esegue tutte le migrazioni e due ripristini con lo stesso [popolamento](demo-seed.mjs) in PGlite, con Auth simulata. Confronta gli account per clinica ed email, le assegnazioni, le pubblicazioni, le risposte e gli indicatori. Gli UUID tecnici cambiano a ogni ripristino.

Su entrambe le cliniche scegliere i seguenti profili locali. Le date seguono il mese del ripristino in Italia.

| Profilo | Account | Cosa mostrare |
|---|---|---|
| Alex Riva | paziente1 | Fisio1, un percorso per il ginocchio e due pubblicazioni. Seduta il giorno del ripristino e appuntamenti successivi. |
| Giulia Serra | paziente2 | Primo percorso concluso con Fisio1, rientro il mese successivo e riattivazione con Fisio2 il mese dopo. Nuovo percorso per la spalla. |
| In attesa | paziente15 | Accesso senza piano pubblicato. |
| Dimesso | paziente10 | Storico in sola lettura. |

Il rientro è un evento sintetico dello storico di segreteria. Le anteprime commerciali restano statiche. I programmi conclusi includono quello precedente di Giulia, quindi sono tre in Aurora e quattro in Bosco.

Per la verifica integrale con Auth reale locale, ad app avviata, eseguire in un secondo terminale `. ./scripts/clinics/setup.ps1 -Demo` e poi `node scripts/clinics/test-demo.mjs` solo se si desidera azzerare la demo. La prova ripristina due volte il database e cancella i messaggi Mailpit della demo.

### S9-12 · Prova della demo

Usare l’app locale su `127.0.0.1:3119` con i profili iniziali di S9-11, senza azzerare il database. Verificare che Alex sia assegnato a fisio1, Giulia a fisio2 con avviso di revisione da leggere e paziente10 ancora archiviato. Se i profili sono stati modificati, confrontare i dati prima di interpretare un errore come regressione.

Da PowerShell sulla radice di main

```powershell
node scripts/clinics/test-tour-access.mjs
node scripts/clinics/test-tour.mjs
node scripts/clinics/test-tour.mjs --bosco
```

Il primo test controlla attesa, errore e HTML dell’invito senza inviarlo. Il secondo esegue le sette tappe con Aurora, il terzo con Bosco. Aggiungere `--guide --headed` per provare la presentazione con browser visibile, note nel terminale e 10 minuti e 30 secondi complessivi riservati alla spiegazione. Senza `--guide` si misurano le sole operazioni automatiche. Usare `--shots` per salvare le schermate locali con dati fittizi in `.s8-demo`. Si possono ripetere singole tappe, ad esempio `node scripts/clinics/test-tour.mjs 4 7`.

La prova browser apre i moduli e annulla prima del salvataggio. Per verificare anche gli effetti delle scritture, ripetere la matrice S8-11 indicata sopra e poi eseguire le prove seguenti sul solo container locale. Servono le sessioni create dai test dei permessi.

```powershell
Get-Content scripts/clinics/check-invites.sql,scripts/clinics/check-tour.sql | docker exec -i supabase_db_rehab-demo psql -X -U postgres -v ON_ERROR_STOP=1
```

Le transazioni verificano creazione, invito, riassegnazione di Alex, revoca, lettura dell’avviso e riattivazione di paziente10, poi annullano le modifiche. Non parte alcuna email.

# S8-01 e S8-02 in locale

Usare PowerShell dalla radice di main con Docker Desktop, dipendenze installate e Chromium Playwright. Il progetto dedicato `rehab-clinics` usa le migrazioni dell’app più il vincolo di appartenenza singola. La migrazione aggiuntiva presuppone un database nuovo. Non applicarla ai dati storici. Configurazione, chiavi e credenziali fittizie rimangono in `.s8-local`, esclusa da Git.

Nel primo terminale avviare Supabase e il server. Next ascolta su loopback alla porta 3109. La porta 3108 serve solo al webhook firmato raggiungibile da Docker.

```powershell
. ./scripts/clinics/setup.ps1
node scripts/clinics/start.mjs
```

In un secondo terminale dedicato, dopo l’avvio di Next, preparare i dati e lanciare le prove.

```powershell
. ./scripts/clinics/setup.ps1
node scripts/clinics/provision.mjs
Get-Content scripts/clinics/check.sql -Raw | docker exec -i supabase_db_rehab-clinics psql -U postgres -v ON_ERROR_STOP=1
node scripts/clinics/test.mjs
node scripts/clinics/test-roles.mjs
node scripts/clinics/test-staff.mjs
Get-Content scripts/clinics/check-staff.sql -Raw | docker exec -i supabase_db_rehab-clinics psql -X -U postgres -v ON_ERROR_STOP=1
node scripts/clinics/test-reception.mjs
# S8-09 simula la dimissione di Luca Demo e lo riattiva con cambio di fisioterapista
node scripts/clinics/test-reception.mjs --return
Get-Content scripts/clinics/check-reception.sql -Raw | docker exec -i supabase_db_rehab-clinics psql -X -U postgres -v ON_ERROR_STOP=1
node scripts/clinics/test-registry.mjs
Get-Content scripts/clinics/check-handover.sql -Raw -Encoding utf8 | docker exec -i supabase_db_rehab-clinics psql -X -U postgres -v ON_ERROR_STOP=1
node scripts/clinics/test-invites.mjs
Get-Content scripts/clinics/check-invites.sql -Raw | docker exec -i supabase_db_rehab-clinics psql -X -U postgres -v ON_ERROR_STOP=1
```

Aprire [Aurora](http://127.0.0.1:3109/area/clinica/aurora) o [Bosco](http://127.0.0.1:3109/area/clinica/bosco). Gli indirizzi sono `admin@example.test`, `fisio@example.test` e `paziente@example.test` per entrambe. Il test attiva gli account ancora in attesa, registra le password casuali in `.s8-local/credentials.json` e cambia quella di aurora-fisio a ogni esecuzione. Usarlo solo sui dati di prova automatici. Attendere almeno 60 secondi prima di ripetere il recupero.

Aurora include anche `fisio2@example.test` (fisioterapista e amministratore), `paziente2@example.test` (assegnato al secondo fisioterapista) e `segreteria@example.test`. La prova S8-03 usa le credenziali generate da test.mjs e il database locale. Può essere ripetuta separatamente. Le modifiche SQL alle schede e ai ruoli avvengono in una transazione con rollback.

Per l’attivazione manuale usare [Mailpit](http://127.0.0.1:58324) al posto del test automatico. I codici scadono dopo 10 minuti. Per rinnovare gli inviti ancora in sospeso eseguire `node scripts/clinics/provision.mjs --reinvite`. I due contesti Playwright simulano dispositivi separati. Le schede dello stesso profilo browser condividono la sessione.

Per S8-04 aprire Aurora con `admin@example.test` e scegliere Amministrazione → Invita personale. Il test invita `staff-a@example.test` e `staff-b@example.test` come fisioterapisti e `staff-c@example.test` per la segreteria. Le esecuzioni successive riutilizzano questi tre account, sospendendoli e riattivandoli. Per una nuova prova manuale scegliere un altro indirizzo @example.test. La verifica SQL usa le sessioni locali dei test precedenti e annulla le proprie modifiche.

Per S8-05 e S8-07 entrare in Aurora con `segreteria@example.test`. Il test usa i fisioterapisti staff-a e staff-b creati da test-staff.mjs. Al primo avvio crea e attiva `luca-demo@example.test`. Prova il cambio tra i due professionisti e ripristina l’assegnazione iniziale con un nuovo avviso da leggere. Per controllarlo aprire l’area del fisioterapista indicato nell’anagrafica di Luca Demo. La prova SQL di continuità richiede le sessioni dei test precedenti, usa il paziente di prova assegnato a fisio e annulla i dati clinici simulati.

Per S8-06 il test crea Giulia D’Angiò ad Aurora e la lascia in attesa di assegnazione. A ogni esecuzione alterna giulia-iniziale@example.test e giulia-demo@example.test sulla stessa scheda. Se il nome o l’assegnazione sono cambiati si ferma per preservare le modifiche. Le verifiche SQL aggiuntive vengono annullate.

Per S8-08 il test crea Rita Demo con `invito-demo@example.test` ad Aurora, assegnata a staff-a. Attende il minuto previsto tra i due invii in Mailpit. Le prove successive sullo stesso account controllano il rifiuto del riuso e l’accesso. Per ripetere l’intero ciclo con un nuovo indirizzo usare `node scripts/clinics/test-invites.mjs invito-demo-2` scegliendo un suffisso numerico libero. La prova SQL simula la revoca e l’invio fallito con rollback.

Per terminare usare Ctrl+C nel primo terminale e `node_modules/.bin/supabase.cmd stop --workdir .s8-local` nel secondo. Chiudere i terminali dedicati per eliminare le variabili di processo.
