# Backlog di prodotto

[Roadmap](roadmap.md) · [Sprint 4](sprints/sprint-4.md) · [Sprint 5](sprints/sprint-5.md) · [Sprint 6](sprints/sprint-6.md) · [Sprint 7](sprints/sprint-7.md) · [Sprint 8](sprints/sprint-8.md) · [Sprint 9](sprints/sprint-9.md) · [Audit UX](ux/risultati/README.md)

Priorità proposte al 23 dicembre 2026. P0 indica un blocco o un rischio grave, P1 il lavoro essenziale per la prossima consegna, P2 un miglioramento importante, P3 una rifinitura. Gli ID rimangono stabili quando cambia lo stato.

## Piano per le cliniche

Responsabilità aggiornate il 27 dicembre 2026: il ciclo completo di generazione del programma da parte del fisio ed esecuzione/feedback del paziente è affidato a Fu su questo Codex, inclusi gli sviluppi applicativi. [Mappa degli ID e dipendenze nella roadmap](roadmap.md#responsabilità-di-sviluppo--decisione-del-27-dicembre-2026). Gli ID e gli stati sotto restano invariati. [Flusso locale e consegna delle versioni stabili](sviluppo-condiviso.md).

[Visione](product-vision.md) · [Requisiti e permessi](requirements.md) · [Questioni da risolvere](open-questions.md) · [Demo](visione-demo.md)

Ordine delle fasi e [Sprint 8](sprints/sprint-8.md) confermati. S8-01–11 verificati nell’app locale con dati fittizi. La demo S8-10 è separata dai test precedenti e ripristinabile in locale. [Sprint 9](sprints/sprint-9.md) in corso. S9-01–03, conteggi S9-04 e anteprime S9-05 in locale. S9-06 in prova con KPI da confermare. S9-07–10 in locale. [S9-11 in locale](sprints/sprint-9.md#s9-11-in-locale). [S9-12 verificato in locale](sprints/sprint-9.md#s9-12-in-locale).

| Fase | ID | Criterio di accettazione | Dipendenze |
|---|---|---|---|
| 1 · Fondamenta | ORG-01 | RE.HAB attiva la clinica monosede e gli account iniziali alla vendita. Accesso per URL della clinica, account distinti anche a parità di email. Provare isolamento e ripristino locale. | [S8-01 e S8-02 verificati in locale](sprints/sprint-8.md#integrazione-locale). [S8-10 verificato in locale](sprints/sprint-8.md#s8-10-in-locale). [S8-11 verificato in locale](sprints/sprint-8.md#s8-11-in-locale) |
| 1 | ORG-02 | Ruoli cumulabili solo se attribuiti esplicitamente nella stessa clinica. Admin gestisce il personale e ha sola lettura clinica per quel ruolo. Alla sospensione del fisioterapista la segreteria riassegna i pazienti. | [S8-03–05](sprints/sprint-8.md#s8-05-in-locale) e [S8-07](sprints/sprint-8.md#s8-07-in-locale) verificati in locale. [S8-11 verificato in locale](sprints/sprint-8.md#s8-11-in-locale) · ORG-01, ACC-01, LEG-01 prima dei dati reali |
| 1 | DEMO-01 | La segreteria registra anche in attesa di assegnazione, assegna e invita via email senza QR. Provare accesso senza piano e diniego dei contenuti clinici alla sola segreteria. | [S8-05](sprints/sprint-8.md#s8-05-in-locale), [S8-06](sprints/sprint-8.md#s8-06-in-locale) e [S8-08](sprints/sprint-8.md#s8-08-in-locale) verificati in locale con Mailpit · ORG-02, MAIL-01 esterno aperto |
| 1 | PAT-01 | Al massimo un fisioterapista e al massimo un percorso attivo. Riassegnare conserva storico e piano, revoca subito il precedente accesso e segnala al nuovo professionista la revisione. Solo la segreteria riattiva sulla stessa scheda per un nuovo percorso. | [S8-07 verificato in locale a sessioni aperte](sprints/sprint-8.md#s8-07-in-locale). [S8-09 verificato in locale](sprints/sprint-8.md#s8-09-in-locale). [S8-11 verificato in locale](sprints/sprint-8.md#s8-11-in-locale) · DEMO-01 |
| 2 · Demo | BRAND-01 | Logo, colori e firma Powered by RE.HAB nell'area paziente e negli inviti. Dopo la configurazione iniziale admin modifica solo i contatti. Verificare tutti i collegamenti esterni. | ORG-01, [contatti](requirements.md) · [S9-02 verificato in locale](sprints/sprint-9.md#s9-02-in-locale). [S9-03 verificato in locale](sprints/sprint-9.md#s9-03-in-locale) |
| 2 | DEMO-03 | Verificare le quattro aree su Aurora e Bosco con accesso diretto ai profili della [demo online](sprints/sprint-9.md#demo-online-per-i-test). Admin vede statistiche operative, aderenza, completamento e andamento. Segreteria vede due KPI e anagrafiche. Fisio vede attività e segnalazioni, con tab Pazienti separata. | ORG-02, PAT-01, formule da concordare · [S9-04 conteggi verificati in locale](sprints/sprint-9.md#s9-04-in-locale) · [S9-06 in prova](sprints/sprint-9.md#s9-06-in-locale) · [S9-07 in locale](sprints/sprint-9.md#s9-07-in-locale) · [S9-08 verificato in locale](sprints/sprint-9.md#s9-08-in-locale) · [S9-01](sprints/sprint-9.md) |
| 2 | RET-01 | Mostrare già alla demo anteprime di fidelizzazione, ritorno, riattivazione e confronti tra professionisti e protocolli. Grafici dimostrativi etichettati e separati dai risultati calcolati. | DEMO-03 · [S9-05 verificato in locale](sprints/sprint-9.md#s9-05-in-locale) · [Dati S9-11](sprints/sprint-9.md#s9-11-in-locale) |
| 2 | APP-01 | Il paziente trova solo la seduta odierna in Oggi. Prossime sedute, Progressi e Percorso hanno tab proprie. Profilo e contatti sono separati. | PAT-01, FU-08 per indicatori · [S9-09 in locale](sprints/sprint-9.md#s9-09-in-locale) · [S9-10 in locale](sprints/sprint-9.md#s9-10-in-locale) · [S9-01](sprints/sprint-9.md) |
| 3 · Motore | MOD-01 | Modelli condivisi nella sola clinica. Protocolli, valutazione iniziale, esercizi e consigli comuni gestiti da Fu tramite Codex. Nessuna aggiunta locale di esercizi o pannello di caricamento. | KB-01, transizione da S3 e S5 da definire |
| 3 | DEMO-02 | Dalle risposte al questionario unico generare una bozza adattata e tracciabile. Il fisio cambia esercizi, dosi e calendario e approva prima della pubblicazione. Escludere creazione manuale da zero. Provare dati mancanti, conflitti e aggiornamento di protocollo senza alterare piani attivi. | KB-01, PRO-01 |
| 3 | MAIL-02 | Verificare email di attivazione, recupero, pubblicazione e aggiornamento. Nessun invio per bozze, promemoria o push. Segnalazioni al fisio solo in dashboard. | MAIL-01, DEMO-02 |
| 3 | CL-02 | Tradurre in criteri verificabili le [otto decisioni di Fu](open-questions.md). Registrare per ogni ID l'esito e un caso di prova. | FU-01–03 per segnalazioni, rivalutazione e dimissione. FU-04–08 per sedute e progressi. Tutte aperte. |
| 3 | POST-01 | Dopo dimissione restano storico, progressi, contatti e consigli statici per tipo di percorso senza scadenza, timer, feedback, notifiche o nuovo piano. | FU-03, contenuti validati da Fu, LEG-01 |
| 4 · Seduta | SES-01 | Eseguire un esercizio alla volta con istruzioni testuali, timer, recuperi automatici, suoni, pausa, ripresa e salvataggio. Verificare feedback, calendario e progressi secondo le decisioni confermate. | APP-01, DEMO-02, CL-01, CL-02 |
| 4 | PWA-01 | Provare installazione e seduta su smartphone, schermo acceso dove disponibile e ritorno dopo blocco o cambio app. Documentare limiti del timer. | SES-01, UX-10 e UX-11 |
| 5 · Prova | E2E-01 | Ripetere il percorso completo con dati fittizi, inclusi riassegnazione, dimissione e ritorno. Registrare risultati per ruolo e versione. | Fasi 1–4, DEV-01 e PIL-01 tecnico |
| Prima dei dati reali | LEG-01 | Ottenere e documentare il [parere legale](open-questions.md) e trasformare le decisioni in requisiti verificabili. Privacy e consensi interamente aperti. | PIL-01 resta aperto fino alle verifiche |
| Commerciale | COMM-01 | Validare prezzo e incentivi all'adozione con le cliniche. Confrontare canone per fascia e tariffa a consumo. | [Ipotesi commerciali](product-vision.md) |
| Futuro | RET-02 | Calcolare realmente le metriche anticipate da RET-01 dopo aver definito eventi, periodi, denominatori e visibilità. | RET-01, LEG-01 |

Fuori dalla prima versione restano video, esportazioni, prenotazioni, chat e richieste interne di ricontatto. Le comunicazioni successive al contatto spettano alla clinica. Eventuali sviluppi richiedono una decisione separata.

## Lavoro aperto preesistente

E2E-01 · 26 dicembre 2026: [script locale per compilare una bozza del piano](testing/piano-paziente-locale.md), con paziente dedicato e dati fittizi. Primo scenario sul flusso S3 corrente; non chiude E2E-01 o S8-10. Stato del collaudo e limiti nella guida.

PRO-01 / E2E-01 · stessa data: [script della valutazione meniscale](testing/valutazione-meniscale-locale.md), 61 campi del caso fittizio, controllo di completezza e pausa prima di salvare. Test automatico superato; nessuna generazione o approvazione clinica.

PRO-01 · decisioni di Fulvio del 26 dicembre 2026: sostituire i campi free text che alimentano logiche con risposte chiuse; mantenere misure numeriche strutturate con unità/metodo, senza introdurre cut-off non verificati. Le note narrative non guidano automatismi. Definire dipendenze e controlli fra risposte, distinguendo sconosciuto/non rilevato/non applicabile. Per ora la forza quantitativa è facoltativa e la sua sola assenza non blocca il primo piano APM; nessuna forza normale o clearance dedotta dal vuoto. Criteri di accettazione: nessun ramo decisionale dipende da testo libero, combinazioni incoerenti richiedono riconciliazione, primo piano proponibile senza misura di forza quando le altre dipendenze sono risolte. **Pianificato, non implementato**; regole/dosi e altri requisiti clinici non approvati da queste decisioni.

| ID | Priorità | Funzionalità e risultato atteso | Stato o dipendenza |
|---|---|---|---|
| DEV-01 | P1 | Aggiornare le dipendenze di sviluppo segnalate da npm audit e ripetere i controlli | [Sprint 7](sprints/sprint-7.md) · ultimo audit con 1 critica e 8 moderate, nessuna di produzione · da ripianificare entro E2E-01 |
| UX-10 | P2 | Verificare su telefono reale e secondo dispositivo compilazione, rete e sospensione (S4-A, S4-D) | [Prova fisica aperta](ux/test/sedute.md) |
| UX-11 | P2 | Verificare VoiceOver o TalkBack, inclusa la distinzione tra campi di esercizi diversi (S4-A, S4-B, S4-C) | [Prova con lettore aperta](ux/test/sedute.md) |
| UX-12 | P2 | Provare su telefono reale creazione, anteprima, differenze e archivio dei modelli (S5-A–D) | [Prova fisica aperta](ux/test/modelli.md) |
| UX-13 | P2 | Verificare con lettore di schermo selezione del modello, dosi, conferme e ritorno del focus | [Prova con lettore aperta](ux/test/modelli.md) |
| CL-01 | P1 | Validare con il fisioterapista questionario, dosi parziali e indicatori (S4-B, S4-C) | [Revisione aperta](ux/test/sedute.md) prima del pilot |
| KB-01 | P2 | Verificare un documento di prova e identificare fonti, lacune e punti da validare | In attesa del riscontro del collaboratore |
| PRO-01 | P2 | Trasformare il protocollo di meniscectomia in una bozza modificabile e tracciabile | Prototipo della raccolta dati nella tab Valutazioni, 26 dicembre: [perimetro e prove](ux/prototipo-valutazione-menisco.md). Generazione e regole cliniche non attivate; dipende da KB-01 e revisione clinica |
| UX-14 | P2 | Verificare su telefono reale e con lettore di schermo le operazioni di accesso | [Scenari Sprint 6](ux/test/accessi.md) |
| MAIL-01 | P1 | Configurare posta esterna, origine affidabile e ritorni su più dispositivi | [Sprint 7](sprints/sprint-7.md) · Database allineato e Auth verificato. Variabili configurate solo per Preview. Recupero e invito professionale verificati via HTTPS. Prove manuali aperte per invito paziente via email, conferma in Preview e passaggio PC–telefono. Lettore di schermo in UX-14 · [limiti attuali](accessi.md) |
| PIL-01 | P1 | Verificare permessi, ciclo di vita dei dati e requisiti di riservatezza | Prerequisito per dati reali, parte tecnica in E2E-01, riesame LEG-01 |

Per R5–R9 consultare le [evidenze e i criteri di accettazione](ux/risultati/2026-12-21/audit.md). La priorità del pilot riguarda il passaggio a dati reali e non blocca le prove con dati fittizi.

MAIL-01 · [Gmail temporaneo](accessi.md) predisposto per le conferme. SMTP attivo. Restano verifica con seconda casella e sostituzione prima del pilot.

## Funzionalità completate nel perimetro storico

| ID | Consegna | Verifica |
|---|---|---|
| S1 | Autenticazione, studi, ruoli e assegnazioni | [Sprint 1](sprints/sprint-1.md) |
| S2 | Dashboard, schede, ricerca, archivio e inviti monouso | [Sprint 2](sprints/sprint-2.md) |
| S3 | Valutazioni private, libreria, piano, calendario, versioni e storico | [Sprint 3](sprints/sprint-3.md) |
| S4-A | Aprire la seduta di oggi e registrare esiti per gli esercizi assegnati | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S4-B | Raccogliere dolore, difficoltà e motivi di omissione e inviare il riepilogo | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S4-C | Consultare storico e aderenza con conteggi verificabili | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S4-D | Proteggere le sedute da accessi impropri, invii doppi e interruzioni | [Chiusura tecnica locale](sprints/sprint-4.md) |
| S5-A | Libreria personale di modelli per studio | [Chiusura tecnica locale](sprints/sprint-5.md) |
| S5-B | Creazione da zero o da piano pubblicato | [Chiusura tecnica locale](sprints/sprint-5.md) |
| S5-C | Applicazione del modello a una bozza | [Chiusura tecnica locale](sprints/sprint-5.md) |
| S5-D | Versioni, archiviazione e tracciabilità | [Chiusura tecnica locale](sprints/sprint-5.md) |
| ACC-01 | Recupero password, amministrazione degli studi e revoca delle assegnazioni | [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-A | Recupero password | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-B | Permessi amministrativi per studio | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-C | Inviti ai professionisti | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-D | Sospensioni e revoche con conservazione dello storico | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S6-E | Registro delle operazioni amministrative | ACC-01 · [Chiusura tecnica locale](sprints/sprint-6.md) |
| S7-A–D | Posta, codici, inviti professionali e reinvio | [Chiusura tecnica](sprints/sprint-7.md) · MAIL-01 e UX-14 aperti |
| UX-R1–R4 | Verifica paziente, copia settimana, Oggi e contrasto | [Rapporto P1](ux/risultati/2026-12-21-2/audit.md) |
| UX-R5–R9 | Dosi incomplete, chiusura definitiva, modifiche da conservare, stati vuoti e settimane | [Rapporto P2 e P3](ux/risultati/2026-12-22/audit.md) |
Supporto a S8-10 · [Profili demo locali per clinica](sprints/sprint-9.md#profili-per-la-demo-locale), da verificare con Supabase attivo.
