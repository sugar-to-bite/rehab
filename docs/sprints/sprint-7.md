# Sprint 7 · Posta e accesso da più dispositivi

**Chiuso tecnicamente il 23 dicembre 2026 · Verifiche manuali aperte in MAIL-01 e UX-14 · Nessun rilascio del frontend in produzione.** [Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint 6](sprint-6.md) · [Sprint 8](sprint-8.md)

## Obiettivo

Affrontare MAIL-01. Prima dello sprint gli inviti professionali usavano Mailpit sul PC e il recupero richiedeva lo stesso browser. Consentire le prove da telefono con account fittizi, mantenendo riproducibili i [test locali](../accessi.md).

## Decisioni approvate

1. Priorità. Scegliere MAIL-01 prima del pilot. Proseguire KB-01 in parallelo e attendere la revisione clinica per PRO-01.
2. Ambiente. Preparare uno spazio di prova HTTPS separato, con dati fittizi e destinatari autorizzati. Attivazione esterna subordinata alla disponibilità di dominio, servizio e credenziali.
3. Posta. Usare un unico servizio SMTP configurabile per autenticazione e inviti professionali. Conservare Mailpit in locale.
4. Recupero e conferma. Usare un codice email monouso anche da un browser diverso. Mantenere il link nominativo per accettare l’invito.
5. Pazienti. Conservare QR e link da 72 ore, senza introdurre invii automatici. Mantenere 48 ore per i professionisti.
6. Errori. Consentire il reinvio manuale dopo 60 secondi, limitare i tentativi lato server e invalidare il precedente invito alla rigenerazione.

## Funzionalità e criteri di accettazione

| ID | Funzione | Criterio |
|---|---|---|
| S7-A | Configurazione | In prova accettare solo origini HTTPS autorizzate. Bloccare gli invii se manca la configurazione. Nessun segreto nel browser. |
| S7-B | Posta | Conferme, recuperi e inviti professionali arrivano alle caselle di prova senza dati clinici. Distinguere accettazione del servizio e ricezione verificata. |
| S7-C | Accesso | Iniziare su PC e completare su telefono. Rifiutare codici scaduti, riutilizzati o associati a un altro account. Dopo il cambio password bloccare le sessioni precedenti. |
| S7-D | Reinvio e regressioni | Gestire errori e richieste ripetute senza rivelare account esistenti nel recupero. Nessun codice o link personale nei registri. Conservare revoche, scadenze e isolamento tra studi. |

## Piano di verifica

- Automatizzare con Mailpit e due browser isolati. Provare anche servizio indisponibile, origine errata, reinvio anticipato, invito revocato e conferma di un nuovo account. Ripetere SQL, Playwright, lint, TypeScript e build.
- Verificare separatamente ricezione esterna, cartella spam, collegamenti HTTPS e passaggio PC–telefono con caselle di prova. Registrare ambiente ed esiti. Tenere MAIL-01 aperto fino alla prova esterna e UX-14 fino alle verifiche fisiche e con lettore di schermo.

## Implementazione

- S7-A/B. [Configurazione](../accessi.md) separata per Mailpit e Resend SMTP, con origine HTTPS configurata e un solo destinatario di prova esterno. Budget di 0 €. Sul servizio Auth occorre configurare separatamente lo stesso SMTP e i modelli. Nessuna pubblicazione.
- S7-C. Codici di 8 cifre validi 10 minuti per registrazione e recupero. Modulo raggiungibile da Accesso anche su un altro dispositivo. La conferma richiede poi di riaprire l’invito personale.
- S7-D. Supabase limita le richieste di codice. Il [limite SQL](../../supabase/migrations/20261222145053_staff_mail_limit.sql) protegge anche la rigenerazione e un nuovo invito dopo annullamento per 60 secondi. Conservati QR e link pazienti.

## Verifiche locali

22 dicembre 2026, Windows, Node 24, PGlite, Supabase Docker, Mailpit e Chromium con dati fittizi. Applicata la migrazione locale. Superati test:access e test:mail, compresi invio simulato con risposta 503, origine non ammessa, configurazione incompleta e destinatario errato. Verificati anche secondo invio immediato senza duplicati, email diversa e scadenza simulata retrodatando la richiesta di un account temporaneo poi rimosso.

Build e TypeScript superati. Playwright ha superato 33 prove su 36. Dopo aver atteso il campo codice e separato i browser nel test di recupero, la ripetizione mirata ha superato 4 prove su 4. Totale 36 casi distinti superati in due esecuzioni. Server Wi-Fi riavviato, risposta HTTP 200 dal PC. Audit npm con zero segnalazioni di produzione e nove negli strumenti di sviluppo, una critica su cross-spawn.

Restano aperte MAIL-01 e UX-14. Resend Free collegato tramite Google. Con Windows, Node 24 e Nodemailer, verifica SMTP su TLS 465 superata con chiave di solo invio. Una email di prova alla casella proprietaria, zero rifiuti, stato Delivered in Resend, costo 0 €. La configurazione è isolata in .env.resend.local, escluso da Git.
## Verifiche online del 22 dicembre 2026

Supabase Free del progetto rehab già collegato al sito pubblicato. Configurati Resend SMTP, modelli di conferma e recupero, validità di 600 secondi, origine HTTPS e ritorno su /area/accesso. Otto cifre e intervallo di 60 secondi già impostati. Nessuna migrazione remota o nuova pubblicazione. Sei proprietà fuori dal confronto lasciate invariate. Nessuna opzione a pagamento.

Windows, Node 24, CLI Supabase 3.7 e browser integrato. Registrazione via API HTTPS, entrambe le email ricevute nella posta in arrivo Gmail. Conferma e cambio password eseguiti con la build Sprint 7 sul solo loopback HTTP collegata ad Auth online via HTTPS. Codice riutilizzato rifiutato. Sul [sito pubblicato](https://rehab-pi-one.vercel.app/area/accesso) verificati TLS, HSTS, accesso con la nuova password, nessuno studio, uscita e ritorno al login. Account di prova confermato senza appartenenze o sessioni residue. Password casuale non conservata. Server temporaneo arrestato.

Alla prima verifica il sito pubblicato usava d4439b1b e il database arrivava allo Sprint 3. Le email di Auth ora contengono codici che la vecchia UI non permette di inserire. Restano da verificare interfaccia Sprint 7 e inviti su ambiente HTTPS separato, telefono fisico e lettore di schermo. PIL-01, dati reali e rilascio in produzione restano fuori perimetro.

## Allineamento remoto autorizzato

Backup locale degli schemi public e rehab_private con dati, escluso Auth. Prova di ripristino in PGlite con identità simulate, applicazione delle quattro migrazioni e rollback della transazione riusciti. Sul progetto production rehab la CLI Supabase 3.7 ha applicato solo le quattro migrazioni previste. Otto versioni registrate, nessuna migrazione pendente. Conservati i conteggi di uno studio, quattro appartenenze, due assegnazioni e due schede. RLS attiva sulle 18 tabelle. Console negata al ruolo anonimo. Nessun amministratore nominato. Advisor con avviso sulla protezione dalle password compromesse e indicazioni informative sulle tabelle private senza policy.

Progetto Vercel di prova separato con database condiviso. Prima build automatica annullata perché destinata alla produzione del nuovo progetto. Sito principale invariato, HTTP 200. Nessun cambio di piano.

[Anteprima aggiornata](https://rehab-sprint7-preview-iba9z4g0x-ing-federico-leone.vercel.app/area/accesso) in stato READY. Confermati i metadati delle due variabili sensibili di posta limitate a Preview nel progetto dedicato. Il test locale test:mail è superato. Nel browser integrato su Windows, richiesta dalla Preview HTTPS, ricezione in Gmail, cambio password, rifiuto del codice già usato e nuovo accesso riusciti. Confermata assenza di studi associati prima della prova inviti. Invito inesistente respinto. Uscita e ritorno al login verificati.

Nello studio temporaneo autorizzato, invito professionale inviato dalla Preview tramite Resend e ricevuto in Gmail. Link sulla stessa origine HTTPS, accettazione con account confermato già amministratore dello studio vuoto, ruolo fisioterapista abilitato e secondo utilizzo respinto. Uscita effettuata. Studio temporaneo rimosso. Controllo finale sul database condiviso con uno studio, quattro appartenenze, due schede, zero amministratori e nessuna appartenenza per il tester. Restano invito paziente, conferma direttamente in Preview, telefono fisico e lettore di schermo. Nessun rilascio del frontend in produzione.

MAIL-01 · [Gmail temporaneo](../accessi.md). Implementato il filtro configurabile per le conferme. Windows, Node 24, test:mail e TypeScript superati. SMTP Gmail temporaneo salvato in Supabase il 23 dicembre 2026. Messaggio di accesso automatico via Auth ricevuto in Gmail sulla casella mittente (HTTP 200). Da verificare conferma da QR su una seconda casella dopo il rilascio.
