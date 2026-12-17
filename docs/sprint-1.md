# Sprint 1 · Account, studi e permessi

## Ricognizione della repository privata re-hab

Il vecchio progetto usa lo schema re_hab. In lib/supabase/database.types.ts il ruolo è globale sul profilo e il paziente ha un solo therapist_id. Il client in lib/supabase/server.ts usa la vecchia API sincrona dei cookie. Le migrazioni pregresse contengono anche inviti, log delle sedute, regole cliniche e permessi di servizio.

Riprendiamo l’idea del client server e della separazione tra identità e percorso. Per gli studi introduciamo un modello nuovo. Nessuna importazione di utenti, dati, chiavi o migrazioni dall’archivio. Inviti, calendario e log saranno riesaminati uno per volta.

## Compatibilità dell’ambiente remoto · 17 dicembre 2026

Il progetto Supabase storico è stato riattivato e ispezionato in sola lettura. Non sono emersi conflitti di nomi per le nuove tabelle. L’autenticazione è però condivisa con altre applicazioni. Il trigger `on_auth_user_created` invoca `re_hab.handle_new_user` a ogni creazione di un account, scrive nel profilo storico e legge il ruolo dai metadati modificabili dall’utente.

Non collegare lo Sprint a questo progetto nella configurazione attuale. Preferire un progetto dedicato. Per riusare l’ambiente storico occorre prima concordare la separazione degli account, esaminare le dipendenze del trigger e verificare i permessi di tutte le applicazioni coinvolte. Non eseguire un push indiscriminato delle migrazioni locali sul database condiviso.

## Confini del sistema

- **Demo** · `/demo/menisco` continua a usare soltanto dati fittizi e localStorage. Non richiede account e non trasferisce dati all’area riservata.
- **Area riservata** · `/area` usa Supabase Auth con email e password, cookie HTTP-only e verifica dell’utente sul server. Il proxy di rinnovo è limitato a questo percorso. Senza configurazione l’accesso è disabilitato.
- **Identità** · Un account Supabase può appartenere a più studi. Una sola funzione per account nello stesso studio, anche diversa da quella ricoperta altrove. Gli account sono attivati da un operatore. Nessun ruolo viene scelto dal browser.
- **Studi** · practices contiene i nomi degli studi. practice_memberships associa persona, studio e ruolo. care_assignments consente più professionisti per paziente e più pazienti per professionista. Due chiavi esterne composte verificano studio e ruolo dei partecipanti.
- **Visibilità** · Un utente legge solo le proprie appartenenze, gli studi corrispondenti e le assegnazioni di cui fa parte. Nessuna lettura anonima o modifica diretta dal client. La rimozione dell’appartenenza elimina le relative assegnazioni in quello studio. Non sono presenti cartelle cliniche.
- **Futuro** · Ogni nuova tabella clinica dovrà vincolare lo studio insieme al percorso e verificare l’assegnazione attiva. Le bozze manuali e assistite condivideranno il flusso di approvazione. La knowledge base rimane separata.

## Produzione

L’area riservata usa il progetto Supabase dedicato `rehab` (Francoforte). Vercel riceve solo `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` in produzione. La migrazione iniziale è `20261217204503_practices.sql`. Per i successivi aggiornamenti verificare il riferimento del progetto e confrontare la cronologia prima di applicare migrazioni.

Non caricare account o credenziali di prova su Vercel. Il comando di preparazione degli account è riservato allo stack locale.

## Avvio locale con dati fittizi

Servono Docker e Node 24. Dalla radice del progetto eseguire in ordine

```sh
npm ci
npm run supabase:start
npm run supabase:accounts
npm run dev
```

Aprire [Area riservata](http://localhost:3000/area). Il comando accounts è limitato all’API locale sulla porta 56321. Crea due account con password casuali in `.local-accounts.json` e configura `.env.local` con URL e chiave pubblicabile. I due file sono esclusi da Git. Non condividerli. Per arrestare lo stack usare `npm run supabase:stop`.

| Account locale | Studio Aurora | Studio Bosco |
| --- | --- | --- |
| therapist | Un paziente assegnato | Nessun paziente assegnato |
| patient | Un fisioterapista associato | Nessun accesso |

## Verifiche

- `npm run test:access` applica la migrazione in PostgreSQL embedded con identità simulate. Verifica ruoli, assegnazioni, vincoli tra studi, revoca e scritture negate. Gira anche in GitHub Actions.
- `npm test` controlla la demo e il rifiuto delle richieste anonime. Con i due account locali verifica anche login, sessione dopo il ricaricamento, cambio studio, divieto di accesso diretto e logout su desktop e mobile.
- `npm run lint` e `npm run typecheck` controllano codice e tipi.

## Roadmap e decisioni aperte

1. Confermare ambiente remoto, strategia di attivazione degli account e gestione degli amministratori. Prima di un pilot servono verifica dei permessi sul database di destinazione, valutazione privacy e gestione del ciclo di vita dei dati. Usare solo dati fittizi.
2. Aggiungere elenco pazienti e percorsi per studio, inviti, recupero password e gestione delle assegnazioni. Decidere chi può revocarle e come conservare lo storico.
3. Collegare piani manuali, pubblicazione, calendario e feedback persistenti. Validare accessi e versioni con due sessioni indipendenti.
4. Valutare i protocolli dopo il riscontro del collaboratore. Ogni proposta resta una bozza fino all’approvazione del fisioterapista.
