# Account e accessi · ambiente locale

[Sprint 7](sprints/sprint-7.md) · [Sprint 6](sprints/sprint-6.md) · [Scenari di verifica](ux/test/accessi.md)

Usare soltanto dati fittizi. Avviare Supabase locale con le migrazioni applicate e RE.HAB su `http://localhost:3000`. La [posta locale](http://127.0.0.1:56324) intercetta i messaggi di test. Non pubblicare credenziali, link personali o contenuti della casella.

## Primo amministratore

Un operatore autorizzato può eseguire le seguenti istruzioni nella console PostgreSQL locale. Occorre un account di prova con indirizzo confermato. Sostituire l'indirizzo di esempio con quello dell'account. Il risultato è l'identificativo dello studio.

```sql
select rehab_private.provision_studio(
  'Studio di prova',
  (select id from auth.users where lower(email)='operatore@example.test')
);
```

Per uno studio esistente, passare come terzo parametro il relativo UUID. L'operazione fallisce se esiste già un amministratore. Una nuova appartenenza riceve solo permessi amministrativi. Un fisioterapista già membro dello studio mantiene la propria attività clinica. I pazienti non sono amministratori. La funzione è privata e non è esposta nell'app.

## Operazioni

- **Recupero.** Da Accesso scegliere Password dimenticata, inserire l'email e scegliere Invia codice. Su un altro dispositivo aprire Password dimenticata e Ho già un codice. Inserire email, codice a 8 cifre e nuova password due volte. Il codice vale 10 minuti. Dopo 60 secondi si può richiedere un altro codice. Il cambio ha effetto sull'intero account. Gli accessi dello studio verificano anche la sessione sul database.
- **Invito.** In Amministrazione scegliere Invita fisioterapista. Chi riceve il link accede con l'indirizzo invitato. Un nuovo utente seleziona Non ho un account, apre Conferma email anche da un altro browser, inserisce email e codice e riapre il link di invito. Il link scade dopo 48 ore. Rigenerarlo invalida il precedente. Un invito paziente rimane separato.
- **Permessi.** Un amministratore può nominare un fisioterapista e rimuoverne i privilegi amministrativi. Per interrompere l'accesso di un amministratore privo di ruolo clinico si usa la sospensione. Occorre sempre un amministratore attivo.
- **Sospensione.** Blocca il membro nello studio, revoca gli inviti pendenti emessi e sospende i piani pubblicati in corso. Riattivare il membro non riprende i piani. Il fisioterapista sceglie Riprendi su ogni piano. Il registro e i conteggi non mostrano prescrizioni o risposte.
- **Termina assegnazione.** Dall'elenco pazienti il fisioterapista termina una propria relazione. La scheda non è più accessibile alle due parti. Altre assegnazioni restano valide. L'azione non si annulla dall'app. Per un altro professionista si usa una nuova scheda con invito. Nessun dato passa automaticamente al collega.
- **Registro.** Filtrare per giorno di Roma e operazione. I comandi accettati e i rifiuti gestiti sono registrati, incluse le revoche e gli errori di invio gestiti. Il registro non è un log completo di ogni tentativo di accesso non autorizzato.

## Limiti

Mailpit intercetta le email locali. Aprire la casella solo sul PC. Su telefono aprire l’app via indirizzo di rete e digitare il codice. I link generati con localhost restano utilizzabili solo sul PC. Non usare dati clinici reali.

## Configurazione di prova esterna a costo zero

[Esiti online dello Sprint 7](sprints/sprint-7.md#verifiche-online-del-22-dicembre-2026). Auth online usa Resend per la sola casella proprietaria. Il sito pubblico precedente non gestisce i nuovi codici. Non avviare registrazioni dal sito finché non sarà allineato. Mailpit resta separato.

1. Destinare un ambiente isolato alle prove, con accesso ristretto. Verificare che hosting e uso previsto siano compatibili con il piano gratuito. Nessun aggiornamento automatico a pagamento.
2. In Resend Free usare Google e una chiave limitata al solo invio. Conservare la chiave nei segreti server. Con il mittente onboarding@resend.dev usare esclusivamente la casella del proprietario. Disattivare il tracciamento dei link.
3. Configurare lato server SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, REHAB_APP_URL (origine HTTPS senza percorso o barra finale), REHAB_TEST_EMAIL (casella proprietaria) e RESEND_API_KEY. Il server locale ignora Resend. Il filtro dei destinatari nell’app non copre le chiamate dirette a Supabase Auth. Mantenere le restrizioni del mittente di prova.
4. Su Supabase Auth di prova impostare origine e ritorni HTTPS, conferma obbligatoria, 8 cifre, validità 600 secondi, attesa 60 secondi, limiti di verifica attivi. Copiare i modelli [conferma](../supabase/confirmation.html) e [recupero](../supabase/recovery.html). Configurare [SMTP Resend](https://resend.com/docs/send-with-smtp) con smtp.resend.com, porta 465 TLS, utente resend, chiave di invio come password e stesso mittente.
5. Verificare ricezione e spam separatamente dall’accettazione SMTP. Con una sola casella esterna verificare i flussi in sequenza su account di prova. Per più destinatari occorre un dominio verificato e una revisione del filtro. Lasciare disattivata ogni opzione a pagamento.

Nella [Preview protetta](sprints/sprint-7.md) lo stesso account di prova ha verificato recupero e invito professionale. Per accedere serve prima autenticarsi su Vercel. La password casuale di prova non è conservata. Usare Password dimenticata per sceglierne una nuova. Lo studio temporaneo è stato rimosso.

Sospendere o revocare impedisce le richieste successive. Non cancella contenuti già caricati sul dispositivo. Chiudere le schermate aperte e uscire dall'account sui dispositivi condivisi. Tempi di conservazione, trattamento dei dati reali e procedure di cancellazione restano in PIL-01.

## MAIL-01 · Gmail temporaneo per le conferme dei pazienti

Solo per prove con dati fittizi, senza acquisto di dominio. In Supabase Auth configurare SMTP con smtp.gmail.com, porta 465 TLS, indirizzo Gmail come utente e mittente, password per app dedicata solo in Supabase. Il cambio riguarda tutti i flussi Auth del progetto. Mantenere conferma obbligatoria e limiti di invio. Gli inviti professionali diretti restano su Resend.

Dopo la configurazione impostare REHAB_PATIENT_CONFIRMATIONS=gmail nel deployment aggiornato. Verificare invito nominativo, invio a una seconda casella di prova, reinvio e codice monouso. Il reinvio di conferma è comune agli account in attesa. Per tornare alla modalità di prova rimuovere la variabile, ridistribuire, ripristinare SMTP e revocare la password per app. Prima del pilot passare a un dominio verificato.
