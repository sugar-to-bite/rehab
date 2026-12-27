# Sprint 8 · Fondamenta per le cliniche

**Chiusura tecnica locale · S8-01–11 integrati e verificati nell’app locale. Nessun rilascio.**

[Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Permessi](../requirements.md) · [Questioni aperte](../open-questions.md)

## Obiettivo

Dimostrare in locale che una clinica può attivare il personale, registrare e invitare un paziente e trasferirne la presa in carico preservando account, storico e piano. Le risposte cliniche di Fu possono procedere in parallelo.

## Cinque decisioni confermate

1. **Identità** · Ogni account appartiene a una sola clinica. La stessa email può identificare account distinti in cliniche diverse. Si accede dall'URL dedicato alla clinica.
2. **Ruoli** · Nella stessa clinica si cumulano i permessi dei soli ruoli esplicitamente attribuiti. Per ogni azione valgono i limiti del ruolo che la autorizza.
3. **Attesa di assegnazione** · La segreteria può salvare un'anagrafica senza assegnatario. Alla presa in carico il paziente ha un solo fisioterapista.
4. **Sospensione** · Il fisioterapista sospeso perde l'accesso. La segreteria individua e riassegna i suoi pazienti senza trasferimenti automatici.
5. **Dati** · Ripartenza pulita solo in locale. Conservare integralmente dati e configurazioni online, inclusa la Preview. Nessuna migrazione o cancellazione online prevista.

## Interventi e criteri di accettazione

| ID | Priorità | Backlog | Prova attesa |
|---|---|---|---|
| S8-01 | P0 | ORG-01 | Creare due cliniche monosede con account iniziali. Verificare che anagrafiche, assegnazioni e percorsi appartengano alla clinica corretta. |
| S8-02 | P0 | ORG-01 | Usare la stessa email in due cliniche. Verificare accesso, invito e recupero separati. Cambiare URL non concede accesso all'altra clinica. |
| S8-03 | P0 | ORG-02 | Provare i singoli ruoli e il cumulo admin e fisioterapista. Il solo admin consulta tutte le schede senza modificarle. Il doppio ruolo modifica solo quelle assegnate. |
| S8-04 | P0 | ORG-02 | L'admin invita due fisioterapisti e la segreteria, sospende e riattiva il personale senza perdere lo storico. Verificare il blocco anche a sessione aperta. |
| S8-05 | P0 | ORG-02, DEMO-01 | La segreteria gestisce pazienti, inviti e assegnazioni. Senza altri ruoli non accede ai contenuti clinici né gestisce il personale. |
| S8-06 | P0 | DEMO-01 | Creare, cercare e modificare un'anagrafica della clinica, anche in attesa di assegnazione. Nessun fisioterapista la vede per il solo ruolo clinico finché non è assegnata. |
| S8-07 | P0 | PAT-01 | Segnalare le nuove assegnazioni. Provare cambio diretto e riassegnazione dopo sospensione. Revocare subito al precedente fisioterapista l'accesso derivante dall'assegnazione. Il nuovo riceve storico, piano invariato e avviso di revisione. L'account paziente resta invariato. |
| S8-08 | P1 | DEMO-01 | Inviare e reinviare l'invito soltanto via email, senza QR. Provare attivazione, accesso senza piano e rifiuto del riuso dell'invito. |
| S8-09 | P1 | PAT-01 | Archiviare un percorso concluso e conservare lo storico. Solo la segreteria riattiva il paziente sulla stessa scheda per un nuovo percorso. Impedire due percorsi attivi contemporanei. |
| S8-10 | P1 | ORG-01 | Ripristinare la demo locale e ritrovare gli stessi dati fittizi, senza duplicati né contatti con servizi online. |
| S8-11 | P0 | ORG-01, ORG-02, PAT-01 | Verificare permessi e dinieghi nell'app e nel database, anche con richieste dirette, sessioni già aperte e identificativi di un'altra clinica. |

## Prova di accettazione e ambiente

Usare Supabase locale, Mailpit, test SQL e Playwright con sessioni distinte. Dataset verificato per S8-10, in totale su due cliniche, con 2 amministratori, 2 addetti alla segreteria, 5 fisioterapisti e 30 pazienti (15 con percorso attivo, 5 dimessi, 10 in attesa di valutazione).

Seguire un paziente dalla registrazione all'attivazione via email. Con un piano fittizio già pubblicato, verificare prima il diniego al secondo professionista e poi il passaggio delle autorizzazioni al cambio di assegnazione. Ripetere dopo sospensione. Verificare l'isolamento della seconda clinica durante l'intera prova. Registrare ambiente, esito ed evidenze per ciascun ID prima della chiusura.

## Integrazione locale

24 dicembre 2026 · Windows, PowerShell, Docker Desktop, Node 24.18, Supabase CLI 3.7, Next.js 16.5.3, Mailpit e Chromium Playwright. Base main 7fdac054. [Procedura e test](../../scripts/clinics/README.md).

- **S8-01** · Aurora e Bosco hanno ciascuna amministratore, fisioterapista, paziente, scheda assegnata e percorso in bozza. Prove SQL su entrambe le cliniche, vincoli di unicità e assegnazione, RLS e accesso diretto ai piani. In Chromium la scheda propria si apre, quella esterna restituisce 404. Ripetuta la preparazione senza duplicare gli account.
- **S8-02** · Attivati i sei account via inviti Mailpit. Ogni coppia usa lo stesso indirizzo reale simulato. Verificati accesso a 1366 e 390 px, rifiuto di password e codici incrociati, cambio URL, recupero del fisioterapista Aurora, rifiuto della vecchia password e continuità della sessione Bosco in un secondo contesto browser. La rubrica e l’amministrazione mostrano gli indirizzi di contatto.
- Superati typecheck, lint, build locale, test:mail e test:access. Nessuna migrazione sul database storico, in Preview o in produzione.

### S8-03 in locale

24 dicembre 2026 · Stesso ambiente locale di S8-01 e S8-02. Aurora ha anche un secondo fisioterapista con privilegi amministrativi, un secondo paziente e un account di segreteria. L’operatore attribuisce esplicitamente i ruoli iniziali. L’amministratore può conferire e revocare i privilegi amministrativi dalla gestione del personale.

- [Chromium](../../scripts/clinics/test-roles.mjs) · L’admin consulta le due schede senza comandi di modifica. Il doppio ruolo può filtrare i propri pazienti e modificare la scheda assegnata. La scheda del collega è in sola lettura. Il fisioterapista senza privilegi non vede la scheda del collega. Segreteria e paziente non aprono la scheda clinica. Ripetuti anche i test di accesso con nove account.
- [SQL](../../scripts/clinics/check-roles.sql) · Provate scritture effettive su valutazione e bozza assegnate, consultazione di note e piano, diniego su valutazione, piano e modello fuori competenza, isolamento tra cliniche, revoca e nuova attribuzione nella stessa sessione. Transazione annullata dopo le prove.
- La consultazione amministrativa usa una funzione separata che controlla sessione, appartenenza attiva, privilegio e clinica. I vecchi comandi di gestione delle anagrafiche e di fine assegnazione del fisioterapista sono disabilitati nel progetto locale dedicato.
- La segreteria ha solo l’accesso di base in attesa di S8-05. Il campione contiene bozze e nessun feedback compilato. Per le verifiche successive vedere S8-04, S8-07 e S8-11. LEG-01 rimane aperto. Nessun rilascio.

### S8-04 in locale

24 dicembre 2026 · Windows, Docker Desktop, Supabase locale rehab-clinics, Mailpit e Chromium Playwright. Migrazione e dati circoscritti al progetto dedicato. Nessun invio esterno o rilascio.

- L’amministratore sceglie fisioterapista o segreteria. L’invito non concede privilegi amministrativi. L’attivazione controlla identità, clinica, scadenza, ruolo registrato e permessi attuali di chi ha inviato l’invito. Il rinnovo cambia alias e codice. Le operazioni restano nel registro.
- [Prova nell’app](../../scripts/clinics/test-staff.mjs) · Invitati e attivati due fisioterapisti e un addetto alla segreteria di Aurora. Per tutti e tre verificati il diniego di invito senza privilegi, la sospensione con browser e client API già collegati, il blocco della sessione precedente dopo la riattivazione e il nuovo accesso.
- [Prova SQL](../../scripts/clinics/check-staff.sql) · Verificati intervallo minimo tra invii, rinnovo e revoca, protezione dell’ultimo admin e revoca degli inviti di un amministratore sospeso. Simulata una versione pubblicata. Confermati blocco delle letture e delle scritture, conservazione di scheda, assegnazione, versione ed eventi e permanenza in pausa dopo la riattivazione. Transazione annullata. Ripetuti anche i test locali di S8-01–03.
- Il blocco vale dalla richiesta successiva. Le pagine già visualizzate non vengono oscurate a distanza. Per la riassegnazione manuale e la relativa coda vedere S8-05 e S8-07. Resta aperta la posta esterna.

### S8-05 in locale

24 dicembre 2026 · Windows, Supabase locale rehab-clinics, Chromium Playwright a 390 px, Mailpit. Nessun rilascio. La segreteria consulta solo anagrafiche, contatti dei fisioterapisti, stato dell’invito e assegnazione. Le funzioni SQL controllano sessione, clinica, ruolo e versione della scheda.

- [Prova nell’app e via API](../../scripts/clinics/test-reception.mjs) · Registrato, modificato e cercato Luca Demo in attesa. Assegnato a un fisioterapista, invitato via Mailpit e attivato senza piano. Al cambio di assegnazione il precedente fisioterapista ha perso la visibilità alla richiesta successiva e il nuovo ha visto la stessa scheda. Il paziente è rimasto collegato. Verificati i dinieghi su anagrafiche di un’altra clinica, contenuti clinici e gestione del personale.
- [Prova SQL con rollback](../../scripts/clinics/check-reception.sql) · Verificati elenco da riassegnare, trasferimento dopo sospensione con bozza conservata, rifiuto di dati superati e professionista sospeso, vincoli sugli inviti e sospensione della segreteria a sessione aperta.
- Per le segnalazioni di revisione e lo storico vedere S8-07. Per il reinvio con rifiuto del vecchio codice vedere S8-08. Per la riattivazione vedere S8-09.

### S8-06 in locale

24 dicembre 2026 · Windows, Supabase locale rehab-clinics e Chromium Playwright. Solo dati fittizi. Nessun rilascio.

- La segreteria può registrare e aggiornare nome ed email prima dell’assegnazione. Con un invito in attesa l’email resta bloccata fino alla revoca. Con account attivo il nome resta modificabile e l’email è in sola lettura.
- [Prova browser](../../scripts/clinics/test-registry.mjs) · A 360 px verificati inserimento, rifiuto di indirizzi duplicati o non validi, conservazione dei campi, ricerca senza accenti e in ordine inverso, filtro per stato, modifica dell’email, annullamento e persistenza al ricaricamento. A 1366 px verificati elenco del solo fisioterapista e diniego 404 sulla scheda in attesa.
- [Prova SQL](../../scripts/clinics/check-registry.sql) · Verificati unicità per clinica, stessa email in due cliniche, normalizzazione, modifica obsoleta respinta, blocco email e visibilità solo dopo l’assegnazione. Transazione annullata. L’isolamento del ruolo clinico non limita i privilegi amministrativi conferiti esplicitamente.

### S8-07 in locale

24 dicembre 2026 · Windows, Supabase locale rehab-clinics e Chromium Playwright. Nessun rilascio.

- Prima assegnazione e trasferimento producono avvisi distinti nell’area del fisioterapista e nella scheda. Solo l’attuale assegnatario può segnare come letto l’avviso corrente. La lettura non equivale a una revisione clinica e non interviene sul piano.
- [Prova browser](../../scripts/clinics/test-reception.mjs) · Con segreteria, paziente e due professionisti collegati, verificati il diniego 404 alla richiesta successiva del precedente assegnatario, la continuità della sessione paziente, l’avviso a 360 px, la persistenza dopo ricarica e la nuova notifica al ritorno al primo fisioterapista.
- [Prova SQL](../../scripts/clinics/check-handover.sql) · Cambio diretto con valutazione, piano pubblicato, seduta e feedback fittizi. Confrontati versioni, eventi, note, feedback e programma del paziente. Verificata la modifica delle dosi in bozza senza accesso alla libreria del collega. Dopo sospensione la riassegnazione conserva la pausa. Verificati anche la sola lettura per l’ex assegnatario con ruolo admin e il rifiuto di conferme altrui o superate. Transazione annullata.
- Gli avvisi vengono caricati alla richiesta della pagina. Il cambio di autorizzazione non cancella contenuti già visualizzati.

### S8-08 in locale

24 dicembre 2026 · Windows, Supabase locale rehab-clinics, Mailpit e Chromium Playwright con contesti distinti a 390 e 360 px. Solo dati fittizi e posta locale. Nessun rilascio.

- [Prova browser e API](../../scripts/clinics/test-invites.mjs) · La segreteria di Aurora ha registrato Rita Demo, assegnato un fisioterapista e inviato l’email. Controllati il reindirizzamento del vecchio percorso, l’assenza di QR, il blocco del reinvio anticipato e il reinvio dopo 60 secondi reali. Il primo codice è stato respinto. Il nuovo ha attivato l’account una sola volta. Da un terzo contesto il riuso è stato respinto. Confermati accesso con la password originale senza piano pubblicato e stato attivo in segreteria.
- [Prova SQL](../../scripts/clinics/check-invites.sql) · Revoca e simulazione di invio fallito scollegano l’alias del codice, conservano l’assegnazione e rispettano l’attesa. Verifiche annullate con rollback. Ripetuti i test di segreteria e riassegnazione, lint, typecheck, test:access, test:mail e build.
- Il codice è valido 10 minuti. La prova non include il decorso reale dei 10 minuti, la ricezione su caselle esterne o dispositivi fisici.

### S8-09 in locale

- Ogni scheda ha al massimo un percorso aperto. I piani restano associati al percorso di origine. Per i dati preesistenti si assume un unico percorso per scheda. Solo la segreteria riattiva e sceglie un fisioterapista attivo, anche quello precedente.
- [Test SQL](../../scripts/clinics/check-handover.sql) su Supabase locale con rollback. Verificati blocco con piano in pausa, conservazione di piano chiuso e feedback, diniego agli altri ruoli, rifiuto del professionista sospeso e del secondo percorso attivo.
- [Chromium a 390 px](../../scripts/clinics/test-reception.mjs) con dati fittizi, filtro Archiviato, cambio di professionista, stessa scheda e account, doppio invio respinto. Lint e typecheck superati.
- Archiviazione simulata nei test. Chiudere un piano non dimette il paziente. La procedura di dimissione resta in FU-03. Nessun rilascio.

### S8-10 in locale

- [Guida demo](../../scripts/clinics/README.md#s8-10) e [ripristino](../../scripts/clinics/reset-demo.mjs) su Docker Desktop per Windows. Istanza rehab-demo separata da rehab-clinics, cookie distinti. Il ripristino usa la pipe Docker locale e Mailpit su loopback. La preparazione iniziale richiede CLI e immagini installate.
- [Prova ripetuta](../../scripts/clinics/test-demo.mjs) con modifica di due nomi tra i ripristini. Confermati 39 account, stesse assegnazioni e anagrafiche, 15 piani attivi, 5 dimessi e 10 in attesa di valutazione senza piano. Il database ricrea identificativi e sessioni da zero. Le date sono relative alla giornata di Roma. La posta demo viene svuotata dopo il commit.
- Chromium a 390 px con sessioni distinte e ricarica della pagina per le due segreterie, un paziente attivo e uno in attesa. Lint, typecheck e test:access superati. Nessun rilascio. Per la matrice dei permessi vedere S8-11.

### S8-11 in locale

Chiusura tecnica con dati fittizi su Windows, Docker Desktop, Supabase locale, Chromium a 390 px e Mailpit. [Comandi ripetibili](../../scripts/clinics/README.md#s8-11). Nessuna modifica alle autorizzazioni applicative.

| Profilo | Accesso verificato | Diniego verificato |
|---|---|---|
| Amministratore | Personale e consultazione clinica nella propria sede | Scrittura clinica, gestione anagrafica da segreteria e sospensione di personale esterno |
| Segreteria | Elenco anagrafiche e assegnazioni nella propria sede | Note, piani, feedback e amministrazione del personale |
| Fisioterapista | Schede assegnate, valutazioni e piani | Scheda altrui, accesso dopo trasferimento o sospensione |
| Paziente | Piano pubblicato e sedute proprie | Consultazione professionale della scheda e accesso amministrativo |
| Fisioterapista con ruolo admin | Modifica sulle proprie schede, consultazione amministrativa sulle altre | Scrittura sulle altre e consultazione amministrativa dopo revoca del ruolo |

- ORG-01 · [Browser e API](../../scripts/clinics/test-permissions.mjs) su rehab-demo. Superati dieci casi con sessioni distinte, cinque per clinica. Entrambe le direzioni, URL diretti, identificativi esterni e combinazione di clinica propria con scheda esterna. Esito atteso 404 nell’app e diniego o risultato vuoto nelle letture API.
- ORG-02 · [SQL](../../scripts/clinics/check-permissions.sql) su rehab-demo con rollback. Prima e dopo ogni trasferimento, sospensione e riassegnazione verificati i confini di accesso e la stabilità del piano nell’altra clinica. Su rehab-clinics ripetuti [doppio ruolo](../../scripts/clinics/test-roles.mjs) e [sospensione](../../scripts/clinics/test-staff.mjs) con sessioni aperte. La revoca opera dalla richiesta successiva.
- PAT-01 · Ripetute [riassegnazione nel browser](../../scripts/clinics/test-reception.mjs), [rifiuto del riuso del codice](../../scripts/clinics/test-invites.mjs) e [continuità SQL](../../scripts/clinics/check-handover.sql) con piano pubblicato, nota, feedback, sospensione, archivio e ritorno. Le prove usano pazienti fittizi distinti per i diversi passaggi. Superati anche check-roles, check-staff, check-reception, check-invites, lint, typecheck e test:access.
- La verifica riguarda i casi della matrice in locale. Restano separati la prova completa di fase 5, il riesame LEG-01 e PIL-01 prima di introdurre dati reali.

## Verifiche aperte e limiti

Lavorazione separata autorizzata il 26 dicembre: [prototipo della valutazione meniscale](../ux/prototipo-valutazione-menisco.md), collegato a PRO-01. Integrato nella tab Valutazioni; usa bozze nella sessione del browser. Non realizza gli interventi S8-01–S8-11 né il motore clinico; nessuna modifica a database, servizi o regole cliniche.

- La mappatura è persistente nel progetto dedicato. Prima di un rilascio restano posta esterna, protezioni antiabuso e trattamento dei vecchi account. L’operatore locale prepara gli account iniziali.

- Dashboard definitive, co-branding, anteprime commerciali, motore clinico, seduta guidata, PWA e fatturazione restano fuori perimetro. Usare percorsi fittizi già conclusi per la riattivazione, senza anticipare FU-03.
- La visibilità clinica dell'admin resta soggetta a LEG-01 prima dell'uso con dati reali. Privacy e consensi restano aperti.

## Prova isolata S8-01 e S8-02

24 dicembre 2026 · Windows, PowerShell, Docker Desktop, Node 24.18, Supabase CLI 3.7, Mailpit, SQL e Playwright API. [Laboratorio](../../scripts/s8-lab/test.mjs) separato da app e migrazioni. Nessun rilascio.

Due cliniche fittizie, un account iniziale e una scheda con assegnazione e percorso per ciascuna. Stessa casella reale simulata, alias UUID e password distinti. Superati inviti via hook firmato, rifiuto del riuso e del codice incrociato, password incrociate respinte, recuperi indipendenti e cambio email diretto negato dal hook. Due contesti HTTP simultanei hanno ricevuto 200 sulla propria URL e 403 sull’altra. Verificati anche la funzione SQL via API con entrambi i token, la visibilità RLS e il rifiuto dei collegamenti incrociati.

L’alias è visibile in getUser e va considerato pubblico. Questo primo prototipo risolveva gli alias in memoria e inviava tramite API Mailpit. Per gli esiti successivi vedere [Integrazione locale](#integrazione-locale).

Per ripetere dalla radice con Docker avviato, usare solo il progetto di laboratorio. Ogni esecuzione aggiunge dati fittizi. La porta 57328 deve essere raggiungibile da Docker durante la prova.

```powershell
if (!(Test-Path scripts/s8-lab/.env)) {
  node -e "require('fs').writeFileSync('scripts/s8-lab/.env','S8_SECRET=v1,whsec_'+require('crypto').randomBytes(32).toString('base64')+'\n',{flag:'wx'})"
}
$env:S8_SECRET=(Get-Content scripts/s8-lab/.env).Substring(10)
node_modules/.bin/supabase.cmd start --workdir scripts/s8-lab > $null
$env:S8_KEYS=node_modules/.bin/supabase.cmd status --workdir scripts/s8-lab -o json | Out-String
node scripts/s8-lab/test.mjs
node_modules/.bin/supabase.cmd stop --workdir scripts/s8-lab
Remove-Item Env:S8_KEYS,Env:S8_SECRET
```
- Revisione documentale su Windows e PowerShell, base Git `402b0018`. Confrontati gli obiettivi con le appartenenze multi-studio e gli inviti QR esistenti. Controlli limitati a collegamenti locali, riferimenti agli undici interventi e diff Markdown. Nessuno sviluppo, reset locale, test applicativo o rilascio.

## Criteri precedenti rinviati alla fase 5

Conservare gli ID originari per E2E-01. S8-C è aggiornato alla nuova matrice dei permessi.

| ID | Ambito | Criterio |
|---|---|---|
| S8-A | DEV-01 | Ripetere audit completo e di produzione, applicare aggiornamenti compatibili e documentare segnalazioni residue, impatto e azione prevista. |
| S8-B | Percorso completo | Ripetere due volte la prova da dati iniziali ripristinabili. Il fisioterapista assegnato vede il feedback della seduta una sola volta. |
| S8-C | PIL-01 · Permessi | Verificare i permessi anche nel database. Segreteria senza altri ruoli, altro studio e fisioterapista precedente senza ulteriori permessi non vedono schede cliniche. Admin legge senza modificare. Dopo revoca le richieste successive sono negate. |
| S8-D | PIL-01 · Dati | Per account, inviti, schede, piani, sedute e registri distinguere comportamento attuale, decisioni mancanti e responsabilità. Registrare i blocchi prima del pilot. |

### Test della fase 5

PRO-01 · decisioni del 26 dicembre 2026 registrate nel [backlog](../backlog.md): sostituire free text decisionali con risposte chiuse e controlli fra risposte; mantenere forza quantitativa facoltativa nel primo piano APM. Requisiti pianificati per il motore, senza modifica del perimetro S8-01–S8-11 o approvazione di dosi/regole. Conversione dei campi e generazione non implementate da questa nota.

Automazione aggiunta il 26 dicembre: [valutazione meniscale completa senza salvataggio](../testing/valutazione-meniscale-locale.md), sulla stessa scheda fittizia del piano, con pausa nel browser per il controllo dell'utente. Primo test automatico superato; non completa gli interventi dello sprint o la prova del motore clinico.

Prima automazione locale del 26 dicembre: [compilazione del piano paziente con Playwright](../testing/piano-paziente-locale.md). Riutilizza il server già avviato e salva soltanto una bozza su una scheda fittizia dedicata nel flusso S3. Non è la prova completa S8-B o un ripristino S8-10; da adattare e ricollaudare dopo il prossimo aggiornamento della struttura dell'app.

Prevedere audit npm, lint, TypeScript, build, test SQL, posta e accessi, Playwright con sessioni separate. Verificare invito riutilizzato, sessione aperta durante la revoca e doppio invio. Annotare ambiente, esiti e limiti per ciascun criterio.

Sviluppo e test da avviare. Restano nel backlog UX-10–14, MAIL-01 e CL-01. La chiusura tecnica non autorizza il pilot, il rilascio in produzione o l’uso di dati reali.
