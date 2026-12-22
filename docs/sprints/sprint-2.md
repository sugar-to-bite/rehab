# Sprint 2 · Pazienti e inviti

**Completato · S2** · [Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint successivo](sprint-3.md)

## Criteri di accettazione

Verificare ricerca, modifica e archiviazione di una scheda. Un invito valido collega il paziente corretto una sola volta. Un link revocato, scaduto o presentato da un account diverso non concede accesso.

## Prova locale

Avvia Docker e segui le [istruzioni dello Sprint 1](sprint-1.md). Se hai già lo stack dello Sprint 1, arrestalo con `npm run supabase:stop` e riavvialo con `npm run supabase:start` per caricare la configurazione email. Esegui `npx supabase migration up --local` e `npm run supabase:accounts`. Non occorre resettare il database.

1. Accedi a [RE.HAB](http://localhost:3000/area) come fisioterapista e scegli lo studio.
2. Crea una scheda con nome ed email. Usa solo dati inventati. La ricerca considera nome ed email. Il filtro Attivi include tutte le schede fuori archivio, anche quelle ancora da invitare.
3. Scegli **Crea invito** e consegna privatamente il link o mostra il QR. Il sistema non invia email di invito. Il QR viene prodotto nel browser. Su localhost usa una seconda finestra privata dello stesso computer.
4. Il paziente apre il link. Può usare un account esistente o registrarsi con l’indirizzo indicato. Per le nuove registrazioni apri la conferma nella [posta locale](http://127.0.0.1:56324), poi riapri il link originale e accedi. La conferma dell’indirizzo da sola non crea assegnazioni.
5. Aggiorna la dashboard del professionista e verifica lo stato Collegato.

## Regole

- La scheda è privata per coppia studio e professionista. Un indirizzo può comparire una volta per coppia, anche se archiviato. Un altro professionista può associare lo stesso paziente con un invito separato. Le schede iniziali delle assegnazioni preesistenti usano la parte locale dell’email come nome modificabile.
- Il link scade in 72 ore. Il segreto è nel frammento URL e il database ne conserva solo l’impronta. Modifica, archiviazione, rigenerazione e revoca invalidano il link precedente. Non allegare link a ticket o screenshot.
- L’accettazione verifica sul database l’utente autenticato, l’email confermata, la scadenza e il ruolo. La scheda viene bloccata durante la transazione. Assegnazione e consumo del link sono atomici. Una persona già fisioterapista nello studio non può acquisire il ruolo di paziente nello stesso studio.
- L’archivio serve a organizzare la lista. Non revoca le assegnazioni attive. Il numero di pazienti assegnati comprende anche le schede collegate archiviate. Per togliere l’accesso serve una revoca dell’appartenenza da parte dell’operatore.
- Nessuna scheda è sincronizzata con la demo. Nessun dato clinico viene raccolto.

## Test e rilascio

`npm run test:access` verifica le policy e le transazioni in PostgreSQL embedded. Con lo stack locale attivo e gli account preparati, `npm test` copre anche il percorso tra due sessioni indipendenti. Il test desktop registra un nuovo account tramite Mailpit. Il test mobile usa un paziente attivo. GitHub Actions prepara le fixture su Docker.

Prima di un rilascio applicare in ordine le due migrazioni successive a practices sul progetto dedicato. Mantenere rehab_private fuori dagli schemi esposti. Verificare su Supabase Auth conferma obbligatoria dell’email, URL del sito, recapito SMTP e limiti di invio. L’abilitazione delle registrazioni su Supabase consente la creazione di identità anche tramite API. L’accesso allo studio richiede comunque un invito valido o un’assegnazione dell’operatore. Nessun utilizzo con dati reali prima della verifica del pilot.
