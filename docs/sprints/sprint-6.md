# Sprint 6 · Account e accessi allo studio

**Chiuso tecnicamente il 22 dicembre 2026 · verificato in locale · nessun rilascio.** [Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint 5](sprint-5.md)

Restano aperte UX-14 e MAIL-01 nel backlog. La posta è proposta per lo [Sprint 7](sprint-7.md).

## Obiettivo

Consentire il recupero dell’account e la gestione degli accessi a uno studio senza perdere lo storico o modificare le autorizzazioni negli altri studi. Lo sprint sviluppa ACC-01 e prepara una parte di PIL-01. Solo dati fittizi.

## Stato di partenza

Il codice distingue pazienti e fisioterapisti. La revoca di un invito non interrompe un’assegnazione già accettata. Nella [migrazione delle schede](../../supabase/migrations/20261217215137_patient_directory.sql) le schede dipendono da appartenenze e assegnazioni con cancellazione a cascata. La revoca applicativa deve quindi essere distinta dalla cancellazione dei record. Verificare anche la conservazione di libreria, modelli e provenienza.

## Funzionalità e criteri di accettazione

| ID | Funzionalità | Criteri |
|---|---|---|
| S6-A | Recupero password | Stesso messaggio per indirizzi presenti e assenti. Link temporaneo monouso. Dopo il cambio verificare il nuovo accesso e la gestione delle sessioni precedenti. |
| S6-B | Amministrazione dello studio | Un amministratore gestisce i membri nel proprio studio. Il solo incarico amministrativo non consente lettura clinica. Impedire la rimozione dell’ultimo amministratore attivo. |
| S6-C | Inviti ai professionisti | Invito nominativo per email, valido 48 ore, revocabile e utilizzabile una volta. Supportare account esistenti senza modificare gli altri studi. |
| S6-D | Sospensioni e revoche | Alla richiesta successiva negare letture e scritture non autorizzate anche da sessioni già aperte. Conservare storico e relazioni. Non ripubblicare piani automaticamente. |
| S6-E | Registro accessi amministrativi | Registrare autore, data, studio, destinatario, azione ed esito. Isolare i registri per studio, senza password, token o testi clinici. |

## Decisioni approvate

1. Dare priorità ad ACC-01 e mantenere KB-01 in parallelo. PRO-01 attende la revisione delle fonti.
2. Affidare la creazione dello studio e la nomina del primo amministratore a un operatore autorizzato. Consentire più amministratori.
3. Separare il permesso amministrativo dal ruolo clinico. Un fisioterapista può avere entrambi e mantiene il perimetro dei propri pazienti.
4. Prevedere recupero via email per tutti e inviti nominativi ai professionisti. Lasciare invariato il flusso pazienti.
5. Consentire all’amministratore di sospendere un membro e al fisioterapista di terminare una propria assegnazione. Conservare i dati senza cancellare la relazione. Bloccare nuovi invii dopo la revoca, inclusi quelli di sedute aperte.
6. Alla sospensione segnalare i percorsi da gestire. Niente trasferimento automatico di dati clinici. Per un nuovo professionista usare un nuovo invito e una scheda separata. Dopo riattivazione, ripresa dei piani solo esplicita.
7. Registro amministrativo consultabile per studio, con filtri per data e azione. Definire la conservazione con PIL-01.

## Piano di verifica

- SQL e API con due studi, un amministratore senza ruolo clinico, un amministratore fisioterapista, colleghi e paziente condiviso. Provare due sospensioni concorrenti degli ultimi amministratori.
- Confrontare identificativi, conteggi e contenuti di schede, piani, feedback e modelli prima e dopo sospensione, revoca e riattivazione. Controllare i permessi anche su richieste da sessioni precedenti.
- Posta locale e Playwright con link scaduto, riutilizzato, revocato e account errato. Provare un invio durante la revoca e verificare che gli altri studi rimangano utilizzabili.
- Ripetere regressioni, accessibilità da tastiera, lint, TypeScript e build. Documentare ambiente, esiti e limiti.

Fuori perimetro: registrazione pubblica degli studi, trasferimento dello storico tra professionisti, cancellazione definitiva, protocolli automatici e pilot con dati reali.

## Implementazione locale

- S6-A. Recupero tramite Supabase Auth con cookie dedicato e disconnessione globale dopo il cambio. I controlli delle appartenenze e delle funzioni cliniche verificano la sessione anche sul database.
- S6-B. Prima nomina tramite funzione privata per operatore. Il solo amministratore può gestire lo studio senza leggere schede e feedback. Un fisioterapista con privilegi amministrativi resta limitato alle proprie schede.
- S6-C. Invito professionale valido 48 ore con indirizzo confermato, revoca e rigenerazione. Invio limitato alla posta locale. Nessuna modifica alla durata degli inviti paziente.
- S6-D. Stato di sospensione sul membro e data di revoca sull’assegnazione. Le richieste cliniche e le revoche sono coordinate nel database per studio. La fine dell’assegnazione rende la scheda inaccessibile alle parti, senza cancellarla. Il registro amministrativo riporta solo il codice breve della scheda.
- S6-E. Registro separato per studio, filtri per data di Roma e operazione. Gli esiti gestiti sono registrati, incluse le operazioni rifiutate per tutela dell’ultimo amministratore. Il registro non comprende ogni richiesta non autorizzata o errore infrastrutturale.

[Guida operativa](../accessi.md) · [Scenari UX-14](../ux/test/accessi.md) · [Migrazione](../../supabase/migrations/20261222103837_studio_access.sql)

## Verifiche locali

22 dicembre 2026, Windows, Node 24, PGlite, Supabase Docker e Mailpit, Chromium su desktop e mobile emulato (360, 390, 1366 e 1920 px). Solo dati fittizi. Migrazione applicata al database locale.

- Superati `npm run test:access`, lint, TypeScript e build di produzione locale. SQL copre anche la prima nomina, i link scaduti, revocati, rigenerati, riutilizzati e destinati a un altro account, la conservazione dei dati e l’isolamento tra studi.
- `npm test` ha superato 35 prove su 36. Nel test mobile il campo email era vuoto. Dopo aver atteso l’apertura del modulo e controllato l’indirizzo inserito, `npm test -- --grep "recupero password"` ha superato tutte e quattro le configurazioni. Totale 36 prove distinte superate in due esecuzioni.
- Verificati recupero con posta locale, disconnessione della sessione precedente, invito di un account esistente, sospensione e riattivazione con sessione aperta, revoca, filtri del registro e sospensioni concorrenti che conservano un amministratore attivo.
- Prova integrativa con Chromium e Mailpit dal PC sul server Wi-Fi. Verificate prima registrazione e conferma email del professionista. Con invio e revoca in parallelo, la revoca ha avuto precedenza. Anche il successivo invio e la lettura sono stati negati. Dati temporanei rimossi.
- Limiti. La prova concorrente copre solo l’ordine osservato. Le verifiche su telefono fisico, lettore di schermo e posta esterna sono nel [backlog](../backlog.md). Nessun rilascio remoto.
