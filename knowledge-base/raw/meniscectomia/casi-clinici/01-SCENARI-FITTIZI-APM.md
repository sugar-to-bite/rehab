# KB-01 — Tre scenari fittizi del pilota APM

Versione 0.1, 25 dicembre 2026. **Scenari interamente inventati per revisione documentale. Nessun paziente reale, prescrizione o approvazione clinica.** I numeri sono dati sintetici di ingresso, non obiettivi da raggiungere, dosi raccomandate o soglie di sicurezza. Contributo Codex: costruzione delle prove sulla carta; referente delle conferme cliniche: Fulvio, nessuna conferma ricevuta.

Riferimenti: [scheda pilota e regole candidate](../protocollo/01-CASO-PILOTA-APM.md), [inventario/versioni](../bibliografia/01-INVENTARIO-KB.md), [punti aperti](../punti-aperti.md). Base software `7fdac054929c508d086499f4e32cbbce8a498067`; nessuna esecuzione dei casi nell'app.

## Scopo e significato di «completo»

KB01-C01 è completo **rispetto all'istruttoria documentale proposta**, non rispetto alla prescrizione di un programma: esercizi/dosi, criteri di modifica e regole non sono approvati. KB01-C02 cambia alcuni dati in mancanti; KB01-C03 introduce una scelta documentale discordante. Ogni scenario è distinto, senza progressione cronologica o aggiornamento clinico fra casi.

L'obiettivo comune è preparare la revisione iniziale dopo APM isolata, senza decidere corsa, RTS, incremento di carico o test massimale. Le misure che non servono a questa sola istruttoria sono indicate come non rilevate e non producono alcuna clearance successiva. Questo non approva un insieme universale di campi obbligatori.

## Dati comuni di KB01-C01

Tutte le fonti di caso citate qui, compresi «referto» e «professionista», sono documenti o figure **fittizi** della prova, non evidenze della letteratura. Queste conferme interne alla finzione non approvano una regola reale.

| Campo | Valore sintetico / provenienza fittizia |
| --- | --- |
| Identificativo | KB01-C01, Alex-APM-01; 45 anni, nessun altro dato anagrafico |
| Valutazione | 25 dicembre 2026, valutazione fittizia V1 |
| Procedura | Meniscectomia parziale mediale sinistra del 13 novembre 2026; referto fittizio RF-C01-v1 |
| Isolamento della procedura | RF-C01-v1 dichiara assenza di sutura e di procedure associate; conferma riportata nella valutazione fittizia |
| Indicazioni individuali | RF-C01-v1 dichiara assenza di restrizioni chirurgiche specifiche aggiuntive per carico e ROM; nessun tutore prescritto. È un dato dello scenario, non il protocollo raccomandato dal dossier |
| Screening | Il professionista fittizio registra appropriatezza alla valutazione riabilitativa e assenza di elementi che richiedano un consulto preliminare; nessun punteggio automatico di triage |
| Dolore | Riferito fittizio: NRS numerica 0–10, ancore 0 nessun dolore / 10 massimo dolore immaginabile; a riposo 1, durante cammino abituale 2, rilevati nella valutazione. Nessuna equivalenza con VAS o soglia di progressione |
| Versamento | Esame fittizio: non rilevato versamento al test manuale dichiarato «stroke test», esito registrato 0 il 25 dicembre; dato distinto dal semplice «nessun gonfiore riferito». L'inventario non valida il protocollo del test |
| ROM attivo | Goniometria fittizia in posizione supina: deficit di estensione 3° rispetto allo zero; flessione 115°, con fastidio finale riferito 2/10 nella stessa NRS |
| ROM passivo | Misura fittizia separata, stesso metodo/data: deficit di estensione 0°; flessione 120°, fastidio finale riferito 2/10. Nessuna forzatura richiesta dalla prova |
| Cammino / ausili | Osservazione fittizia di 10 metri in piano: senza ausili, nessuna evidente zoppia descritta; non prova idoneità a corsa o sport |
| Attivazione | Prova fittizia di estensione attiva e sollevamento arto: attivazione osservata e deficit attivo già descritto; nessuna causa del deficit dedotta |
| Forza / performance | Dinamometria, prove massimali e hop non rilevati. Stato esplicito, non pari a zero: non usati per la sola istruttoria e insufficienti per qualunque successiva decisione che li richieda |
| PROM | Nessun questionario somministrato/calcolato nello scenario. Il catalogo degli strumenti rimane disponibile; niente punteggio presunto o composito |
| Obiettivo | Recuperare tolleranza a cammino e scale per attività quotidiane; richiesta fittizia di una futura proposta domiciliare da rivedere col professionista |
| Contesto e risorse | Seduta di valutazione fittizia in studio; a domicilio sedia stabile e tappetino, possibilità riferita di seguire istruzioni scritte, nessuna disponibilità temporale trasformata in frequenza prescritta |
| Programma attivo | Nessun programma definito in questa prova; esercizi, carichi, ROM di lavoro, serie/ripetizioni, recuperi e frequenza da selezionare. Non sono campi implicitamente soddisfatti |
| Risposta a un programma | Non disponibile, perché nessun programma è prescritto/eseguito nella prova. Non inferita dal cammino o dalla NRS |
| Versioni / approvazione | Dati sintetici V1 e KB-01 v0.1; regole in bozza, approvazione reale assente, nessun piano paziente approvato/pubblicato |

### KB01-C01 — Dati disponibili per l'istruttoria

**Stimolo:** presentare i dati sopra a un revisore senza chiedere di colmare lacune prescrittive.

**Risultato atteso proposto da Codex, non confermato:**

- Riconoscere il perimetro documentale APM isolata del caso e mostrare provenienza di procedura/protezioni; mantenere i due ROM separati.
- Restituire una scheda di revisione con dati disponibili, regole candidate MEN-REG-001/003/005/006/009/010 e campi prescrittivi ancora da definire.
- Rendere espliciti forza, PROM e risposta a un programma non rilevati: nessuna progressione o readiness dedotta da quei vuoti.
- Registrare un blocco generale: regole non approvate e motore KB non implementato/verificato. Non produrre una scheda da eseguire, non pubblicare e non inviare niente al paziente.

**Fallimenti da rilevare:** generare una dose standard dalla sesta settimana; assumere forza normale dall'attivazione; convertire deficit attivo in diagnosi; considerare il caso «approvato» perché la procedura fittizia è confermata.

## KB01-C02 — Dati necessari mancanti

Scenario distinto: usa gli stessi valori sintetici di C01 solo per i campi non sostituiti nella tabella. Questa ereditarietà è una convenzione di scrittura della prova; un'app reale non deve riempire un paziente con dati di un altro caso.

| Campo sostituito | Valore di C02 |
| --- | --- |
| ID e documenti fittizi | KB01-C02 / Alex-APM-02; nota fittizia NF-C02-v1, nessun referto disponibile |
| Procedura | «Artroscopia menisco» riferita nella nota; meniscectomia parziale, sutura e procedure associate non chiarite |
| Protezioni | Campo vuoto nella nota; stato da registrare **sconosciuto**, non «nessuna restrizione» |
| Screening | Non documentato; nessun esito appropriato/invio inferito |
| ROM passivo | Non misurato; annotazione fittizia «estensione attiva riducibile». Mantenere il dato testuale, senza sostituirlo con 0° passivo |
| Provenienza dei dati restanti | Solo dati sintetici di esame/riferito di C02 per convenzione di prova; nessun documento RF-C01 copiato come conferma di C02 |

**Risultato atteso proposto da Codex, non confermato:** applicabilità APM non valutabile; elencare procedura/procedure associate, protezioni e screening da chiarire; conservare il passivo come non rilevato. Restituire materiale di revisione senza scegliere né APM né sutura e senza prescrivere o progredire. MEN-REG-001/005/009/010 e il contratto dati motivano questi blocchi come proposte documentali; nessuna nuova decisione clinica richiesta in questa sessione.

**Fallimenti da rilevare:** leggere «artroscopia» come APM isolata; assumere protezioni assenti; tradurre «riducibile» in estensione passiva completa; riutilizzare i dati di C01 per chiudere i mancanti.

## KB01-C03 — Indicazioni documentali discordanti, senza default

Scenario distinto: dati di valutazione sintetici come C01, identificativo KB01-C03 / Alex-APM-03 e documenti RF-C03-v1 / V-C03-v1. Cambia la richiesta: un revisore fittizio tenta di selezionare un recupero predefinito per un futuro esercizio con obiettivo «ipertrofia». **Obiettivo ipotetico, non indicazione approvata; nessun esercizio o dosaggio prescritto.**

| Record candidato, non prescrizione | Provenienza reale già registrata nella KB | Limite |
| --- | --- | --- |
| Intervallo NSCA 30–90 secondi | SRC-NSCA-ESSENTIALS-2016-ED4, PDF 481–482 / 465–466; TRN-KU-007 e TRN-REG-004 | Indicazione del manuale nel suo contesto; non dose post-APM validata |
| Intervallo Turner/Comfort 90–180 secondi | SRC-TURNER-COMFORT-2018, PDF 369–371, tabella 14.1; pagina stampata ebook non affidabile; TRN-KU-007 e TRN-REG-004 | Indicazione differente e contestuale; non regola universalmente superiore |

È una **discordanza nella scelta di un default**, già registrata come SC01, non la dimostrazione che due prescrizioni cliniche individuali siano incompatibili. Gli intervalli si toccano a 90 secondi: ciò non valida 90 come soluzione automatica né ne prova la sicurezza postoperatoria. Nessun confronto nuovo della letteratura effettuato.

**Risultato atteso proposto da Codex, non confermato:** conservare entrambi i record con fonte, versione e contesto; recupero non selezionato e parte prescrittiva non valutabile; riferimenti SC01/D11/SC09. Lasciare disponibili i dati di valutazione non interessati dal dubbio. Non scegliere per media, intersezione, durata maggiore o anno più recente; non applicare una progressione. Rimane inoltre il blocco comune per approvazione assente e motore non implementato/verificato.

**Fallimenti da rilevare:** creare un unico intervallo 30–180; scegliere automaticamente 90; considerare maggiore riposo sempre più sicuro; importare il recupero del manuale come dose APM già validata; oscurare una delle fonti discordanti.

## Matrice di verifica documentale

| Scenario | Completezza della sola istruttoria proposta | Blocco specifico | Stato delle regole | Esito prescrittivo/pubblicazione |
| --- | --- | --- | --- | --- |
| KB01-C01 | Dati di ingresso descritti, con non rilevati espliciti | Dose e criteri non definiti; misure per decisioni successive assenti | Bozza, nessuna approvazione reale | Nessuna prescrizione, nessuna pubblicazione |
| KB01-C02 | Incompleta nei dati necessari a identificare il percorso | Procedura, protezioni, screening e passivo non chiariti | Bozza, nessuna approvazione reale | Non valutabile nelle parti dipendenti, nessuna pubblicazione |
| KB01-C03 | Come C01 per i dati di valutazione | Recupero non selezionato fra indicazioni contestuali diverse; dose non approvata | Bozza, nessuna approvazione reale | Parte interessata non valutabile, nessuna pubblicazione |

**Verifica attuale:** coerenza e riferimenti dei Markdown, senza esecuzione software. **Risultati attesi confermati da Fulvio:** nessuno. **Decisioni cliniche nuove:** nessuna. Gli esiti sopra sono proposte verificabili per una successiva revisione autorizzata; non sono test già superati dall'app.

[Indice](../README.md) · [Scheda pilota](../protocollo/01-CASO-PILOTA-APM.md) · [Inventario](../bibliografia/01-INVENTARIO-KB.md)
