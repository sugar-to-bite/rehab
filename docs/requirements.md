# Requisiti della prima versione per le cliniche

[Visione](product-vision.md) · [Backlog](backlog.md) · [Questioni aperte](open-questions.md)

Questi requisiti descrivono il prodotto da realizzare. Gli sprint 1–7 documentano il comportamento precedente. Le ipotesi FU-01–08 e LEG-01 restano aperte.

## Identità e responsabilità

Ogni account è legato a una sola clinica. La stessa persona, paziente o professionista, usa account distinti in cliniche diverse. Schede, assegnazioni e storico rimangono separati. RE.HAB crea la clinica e gli account iniziali alla vendita. La stessa email è ammessa su account distinti di cliniche diverse. L'accesso avviene dall'URL dedicato alla clinica.

La matrice descrive ciascun ruolo isolatamente. Nella stessa clinica si cumulano soltanto i permessi dei ruoli assegnati esplicitamente. Un amministratore anche fisioterapista può modificare i dati clinici solo dei pazienti assegnati come fisioterapista.

| Ruolo | Può fare | Limiti |
|---|---|---|
| Amministratore | Consultare tutti i dati della propria clinica, inclusi quelli clinici in lettura, gestire inviti, sospensioni e riattivazioni del personale, aggiornare i contatti | Nessuna creazione di anagrafiche paziente, assegnazione, compilazione clinica, creazione di piani o applicazione di modelli. Visibilità da esaminare con il legale. |
| Segreteria | Creare e gestire anagrafiche, invitare pazienti, assegnare, riassegnare e riattivare | Nessun accesso a valutazioni, note, esercizi e feedback. Nessuna gestione del personale. |
| Fisioterapista | Compilare i dati clinici e la valutazione, rivedere, modificare e approvare i piani dei soli pazienti assegnati, consultarne lo storico | Nessuna presa in carico autonoma o consultazione di altri pazienti. |
| Paziente | Consultare il proprio programma pubblicato, svolgere le sedute, registrare feedback, vedere progressi e storico | Nessun accesso alle bozze. Dettaglio delle informazioni cliniche visibili da definire. |

## Dall'ingresso al ritorno

1. La segreteria registra il paziente nella struttura. Può lasciarlo temporaneamente in attesa di assegnazione. Quando lo prende in carico, assegna un fisioterapista e invia l'invito esclusivamente via email. Il paziente attiva l'account e imposta la password. Può entrare anche in attesa del piano. Nessun QR.
2. Un fisioterapista segue più pazienti. Ogni paziente in carico ha un solo fisioterapista, senza collaboratori, e al massimo un percorso attivo.
3. Alla riassegnazione la segreteria mantiene la stessa scheda. Il precedente fisioterapista perde subito l'accesso, il nuovo eredita lo storico e riceve una segnalazione di revisione. Il piano prosegue invariato. Se un fisioterapista viene sospeso, i suoi pazienti passano nell'elenco da riassegnare a cura della segreteria.
4. Alla dimissione, la cui modalità dipende da FU-03, restano disponibili account, progressi, storico e contatti. Il mantenimento consiste in una pagina statica a tempo indefinito associata al tipo di percorso concluso. Consigli generici predefiniti e da validare, senza personalizzazioni locali, prescrizioni attive, timer, feedback, notifiche, monitoraggio o interventi del fisioterapista.
5. Solo la segreteria riattiva il paziente dimesso, assegna il professionista e apre un nuovo percorso sulla stessa anagrafica. Lo storico resta disponibile. Durate e condizioni di conservazione sono da discutere con il legale.

## Dal questionario alla pubblicazione

Fu carica tramite Codex protocolli, regole adattive, esercizi, valutazione iniziale e consigli di mantenimento comuni alle cliniche. Nessun pannello dedicato o ruolo clinico di piattaforma nell'app. Le cliniche non aggiungono esercizi. I modelli riutilizzabili appartengono alla clinica e sono distinti dai protocolli centrali. Il loro impiego nel flusso automatico resta da precisare.

Il fisioterapista compila lo stesso questionario iniziale per tutti. Le risposte determinano protocollo e adattamenti secondo regole prestabilite. Il sistema propone una bozza a durata definita. Il professionista verifica fonti e versione, può modificare esercizi, dosi e calendario, quindi approva e pubblica. Nessuna creazione manuale da zero nel nuovo flusso. Il paziente vede soltanto versioni approvate e pubblicate. Una revisione richiede nuova approvazione. Aggiornare un protocollo lascia invariati i piani attivi.

## Dashboard e navigazione

| Area | Prima versione |
|---|---|
| Amministratore | Conteggi di pazienti, fisioterapisti e programmi attivi o conclusi, aderenza, completamento e andamento nel tempo. Fin dalla demo mostrare anteprime etichettate di fidelizzazione, ritorno, riattivazione e confronti tra fisioterapisti e protocolli. Il calcolo di questi ultimi indicatori è futuro. |
| Segreteria | Anagrafiche, inviti, assegnazioni e due KPI sullo stato dei percorsi. Candidati da confermare sono pazienti con percorso attivo e percorsi in scadenza entro sette giorni. |
| Fisioterapista | Attività prioritarie e segnalazioni interne. Elenco assegnati in una tab Pazienti separata con ricerca e filtri. Criteri clinici da validare con Fu. |
| Paziente | Oggi dedicata alla sola seduta odierna, Prossime sedute per il calendario, Progressi per gli indicatori da validare in FU-08, Percorso per la panoramica completa. Profilo e contatti separati. |

## Seduta e comunicazioni

- Web app installabile come PWA. Un esercizio alla volta, istruzioni testuali, avanzamento guidato, timer, recuperi automatici, segnali acustici, pausa, ripresa e salvataggio dei progressi. Niente video nella prima versione. Schermo acceso dove supportato, senza garantire timer a schermo bloccato. Ripresa e interruzioni dipendono da FU-07.
- Email al paziente per attivazione, recupero password, pubblicazione e aggiornamento del piano. Nessuna email per le bozze. Niente promemoria delle sedute o notifiche push. Le segnalazioni operative al fisioterapista compaiono solo nella dashboard.
- Pagina Contatti con nome, logo, indirizzo e mappa, telefono, WhatsApp, email, sito e orari. RE.HAB configura tutto alla vendita. Poi l'amministratore modifica solo i recapiti e gli orari. Telefonate e messaggi passano per canali esterni gestiti dalla clinica. Nessuna chat, richiesta interna di ricontatto, prenotazione o agenda appuntamenti.
- Consultazione nell'app. Nessuna esportazione PDF o Excel nella prima versione.
