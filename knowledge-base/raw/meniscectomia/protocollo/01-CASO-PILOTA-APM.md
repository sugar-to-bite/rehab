# KB-01 — Caso pilota documentale: meniscectomia parziale isolata

Versione 0.1, 25 dicembre 2026; condivisione documentale autorizzata il 26 dicembre. **Bozza documentale. Stato clinico: bozza. Approvazione clinica reale: non ricevuta. Utilizzabile come regola attiva nell'app: no.** Nessun programma prescritto o piano pubblicato da questo documento.

Provenienza: KB consolidata REHAB, versione editoriale iniziale 0.1 del 20 ottobre 2026, moduli e integrazioni identificati nell'[inventario con hash](../bibliografia/01-INVENTARIO-KB.md). Contributo Codex: selezione documentale e raccordo a KB-01. Referente delle decisioni cliniche: Fulvio; nessuna decisione attribuita senza conferma esplicita. Base repository: `7fdac054929c508d086499f4e32cbbce8a498067`, `main`. I percorsi di origine citati sotto appartengono alla biblioteca, non sono ulteriori file già copiati nel repository.

## Obiettivo e perimetro

Preparare il materiale che il collega potrà usare per progettare e verificare PRO-01: raccogliere dati con provenienza, rendere visibili lacune e regole candidate, conservare la ragione delle proposte e fermare l'automazione dove manca una conferma. Questa è una specifica di revisione, non un motore implementato né un protocollo completo.

Perimetro prioritario già confermato nel progetto il 20 ottobre: **meniscectomia parziale isolata**. La presente richiesta autorizza inventario e bozza; non approva dati minimi, dosi, soglie o progressioni. Esclusi sutura, root repair, ricostruzione/trapianto/scaffold, percorso non operativo e procedure concomitanti che richiedano un altro percorso. «Artroscopia» senza chiarimento non identifica l'intervento. L'assenza di procedure associate o di restrizioni va registrata con provenienza, mai dedotta da un campo vuoto.

Il caso pilota è documentale: i [tre scenari fittizi](../casi-clinici/01-SCENARI-FITTIZI-APM.md) ne verificano sulla carta completezza, mancanti e discordanza. Non sono i casi storici tennis, APM-27anni o le simulazioni del 28 ottobre. Nessun dato di pazienti reali è trasferito.

## Versioni e livelli da mantenere distinti

| Livello | Riferimento | Stato da conservare |
| --- | --- | --- |
| Testi KU correnti | `Knowledge base/REHAB-KB/01-KNOWLEDGE-UNITS.md`, 154 schede | Catalogo canonico della biblioteca, clinicamente in bozza |
| Regole correnti | Moduli meniscali e trasversali della stessa cartella, 24 regole | Bozze, non eseguibili per la sola presenza del testo |
| Addenda successivi | Dossier Grieve del 19 novembre: P01–P15 e MEN-REG-005/006/010/014 | Proposte separate, non incorporate qui come già approvate |
| Contratto di dati | `09-CONTRATTO-APP.md`, 20 ottobre | Specifica documentale proposta; riferimento software storico da aggiornare al codice corrente |
| Questa scheda | KB-01, v0.1 del 25 dicembre | Vista selettiva per il pilota; non sostituisce le regole canoniche |
| Esiti degli scenari | Scenari KB01-C01/C02/C03 | Attesi proposti, mai confermati dal professionista in questa sessione |

## Dati per la revisione del pilota

L'obbligatorietà clinica non è stata approvata: la decisione 1 del check guidato resta senza risposta e il check resta sospeso. I campi seguenti sono un **contratto documentale proposto**, derivato dal contratto app e dalle regole in bozza. Una misura diventa necessaria quando la specifica decisione ne dipende; non tutti i test massimali o sportivi sono requisiti di ingresso.

| Area / campo proposto | Registrazione | Uso e mancante |
| --- | --- | --- |
| Identità dello scenario | ID fittizio, versione e data della valutazione | Nessuna anagrafica reale, email o credenziale |
| Procedura | Tipo esatto, data, lato, compartimento se noto, fonte del dato | Procedura non confermata o discordante: applicabilità APM non valutabile |
| Procedure associate | Assenti confermate, presenti con dettaglio, oppure sconosciute | Non trasformare «non riportate» in «assenti» |
| Protezioni | Carico, ROM con/senza carico, ausili/tutore, condizioni e fonte | Mancanti o discordanti: nessuna scelta del percorso meno protetto |
| Screening | Esito registrato dal professionista, elementi pertinenti, consulto richiesto/eseguito | Assenza dello screening non equivale a appropriatezza; nessun algoritmo di triage inventato |
| Dolore e andamento | Scala/versione o descrizione, ancore/unità, momento e compito, data | Non convertire NRS in VAS né in un cut-off di sicurezza; non dedurre persistenza da un numero |
| Versamento | Esito, metodo e data; distinguere riferito da osservato | Non ricavarlo da dolore, SLR o sede dell'intervento |
| ROM | Estensione/flessione attive e passive separate, gradi, metodo, data, sintomi | «Riducibile» non documenta da solo il passivo completo; arco misurato distinto da autorizzato |
| Cammino e ausili | Osservazione del compito, ausilio, tolleranza e data | Rimozione ausili non automatica a una settimana fissa |
| Attivazione | Compito/modalità, esito e data | Non equivale a forza misurata o percentuale di simmetria |
| Forza / performance | Se pertinenti: muscolo, dispositivo, protocollo, lato, unità, data e riferimento | Misura necessaria assente: specifica progressione non valutabile; nessun test extra imposto dal dossier |
| PROM e altri strumenti | Identificativo, forma/versione/lingua, dominio, punteggio nativo, origine e scoring | Catalogo completo preservato; versione non verificata: nessun ricalcolo o conversione. Nessuna somma fra strumenti |
| Obiettivo e fattibilità | Compito desiderato, priorità, esperienza attuale, strumenti e supporto disponibili | Non dedurre capacità attuale dal solo passato sportivo |
| Scheda esercizio, quando selezionata | ID/variante, lato, attrezzo/regolazioni, ROM, resistenza/unità, serie, ripetizioni o durata, recupero, frequenza, istruzioni | Senza selezione e dose approvate non produrre una scheda prescrittiva |
| Risposta e rivalutazione | Lavoro previsto/eseguito separati; rilevazioni durante/dopo/fra sedute e criteri individuali | Niente soglia dolore universale, finestra automatica di 24 ore o aumento percentuale inventati |
| Tracciabilità | Versioni di dati, regole/KU/fonti, revisore, ambito e data dell'eventuale approvazione | `non ricevuta` resta distinto da `approvata`; dati fittizi non diventano reperti reali |

Stati da tenere distinti: noto/misurato, riferito, sconosciuto, non rilevato, negativo/assente documentato, non applicabile motivato e discordante. Sono descrizioni documentali, non enum già presenti nel software.

## Schede delle regole candidate: campi comuni

Le sei schede seguenti mantengono gli ID storici. Per tutte: **stato bozza; approvazione non ricevuta; uso attivo no**. Versione di questa vista: KB-01 v0.1; versione della regola madre indicata in ciascuna scheda. Nessuna modifica applicata ai moduli della biblioteca. Popolazione: solo APM isolata confermata, con indicazioni individuali pertinenti. Ogni azione è una traduzione applicativa proposta, senza grading clinico proprio.

L'inventario identifica la versione fisica dei moduli tramite SHA-256. I riferimenti di pagina sono quelli già verificati e riportati nella KB: PDF base 1 e pagina stampata. Non sono una nuova verifica dei PDF in questa sessione.

### MEN-REG-001 — Appropriatezza prima del piano

| Campo | Scheda selettiva |
| --- | --- |
| Origine / versione | `moduli-menisco/02-SCREENING.md`, v0.1, consolidato 20 ottobre |
| Fonte / sezione / grading | SRC-JOSPT-MENISCUS-2018, PDF 16–17 / A16–A17, modello decisionale componente 1; sintesi senza grado autonomo |
| Enunciato | Lo screening distingue appropriatezza, consulto concomitante e invio prima del percorso |
| Dati necessari | Esito dello screening del professionista, procedura, reperti pertinenti e consulti |
| Condizione | Applicabilità confermata dal clinico; nessuna inferenza da sola diagnosi anatomica |
| Proposta | Presentare lo stato dello screening e le indicazioni; mantenere la pratica in revisione se occorrono chiarimenti |
| Mancanti / eccezioni | Esito assente o invio preliminare documentato: niente progressione individuale automatica; nessuna urgenza o diagnosi generata da questa sola scheda |
| Tracciabilità / dubbi | MEN-KU-0039/0125/0126/0127; D00B e decisione 1 sospesa. Le condizioni di triage non sono definite integralmente |

### MEN-REG-003 — Rivalutazione e invio durante il recupero

| Campo | Scheda selettiva |
| --- | --- |
| Origine / versione | `moduli-menisco/02-SCREENING.md`, v0.1 |
| Fonti / sezione / grading | JOSPT PDF 17–19 / A17–A19, diagnosi differenziale; consensus I PDF 4 / 3005, B per segni/sintomi e D per traguardi; consensus II PDF 7 / 3020, rispettivamente C e D nel proprio sistema |
| Enunciato | Quadro incoerente, reperti pertinenti o recupero non conforme ai traguardi definiti richiedono considerazione clinica di rivalutazione/invio |
| Dati necessari | Segni e andamento registrati, sospetti medici, traguardi individuali espliciti e loro verifica |
| Condizione | Il clinico segnala elementi che richiedono revisione; non attribuire durata o diagnosi dal solo dato numerico |
| Proposta | Rendere visibile la richiesta di revisione e impedirne l'aggiramento con un avanzamento automatico |
| Mancanti / eccezioni | Mancanza di segnalazioni non certifica assenza di problemi; soglia di «persistente» e percorso urgente non sono inventati |
| Tracciabilità / dubbi | MEN-KU-0125/0126; D00B/D11. L'app non sostituisce lo screening professionale |

### MEN-REG-005 — Misure strutturate e ripetute

| Campo | Scheda selettiva |
| --- | --- |
| Origine / versione | `moduli-menisco/03-VALUTAZIONE.md`, v0.2; addendum 19 novembre separato |
| Fonti / sezione / grading | JOSPT PDF 2, 17–18 e 21–22 / A2, A17–A18, A21–A22: B per specifici PROM/impairment, C per test funzionali pertinenti; essential data elements come best practice. Consensus II PDF 6 / 3019: PROM B, misure funzionali D |
| Enunciato | Raccogliere domini riferiti, impairment e performance con misure ripetute e identificabili |
| Dati necessari | Data/metodo/unità; ROM attivo/passivo; forza distinta da attivazione; strumento/versione/lingua/dominio e score nativo quando usato |
| Condizione | Misura appropriata al traguardo e alle protezioni; comparabilità del metodo verificata |
| Proposta | Mostrare domini e andamento separati, preservando tutte le scale pertinenti verificate e gli stati dei dati mancanti |
| Mancanti / eccezioni | Niente ricalcolo di versioni non verificate, medie fra scale, equivalenze da 0–100 o clearance da un solo PROM |
| Tracciabilità / dubbi | MEN-KU-0035/0043/0050–0065/0128/0129; D03/S01–S09/GT02. Addenda P02/P04/P05/P06 non approvati |

### MEN-REG-006 — Irritabilità e adattamento individuale

| Campo | Scheda selettiva |
| --- | --- |
| Origine / versione | `moduli-menisco/03-VALUTAZIONE.md`, v0.2; addendum 19 novembre separato |
| Fonte / sezione / grading | JOSPT PDF 16–18 / A16–A18, modello e rivalutazione; sintesi senza soglie o grado autonomo |
| Enunciato | Irritabilità, deficit e risposta orientano l'adattamento; durata dei sintomi e irritabilità non coincidono necessariamente |
| Dati necessari | Quadro corrente, dose prevista/reale se esistente, risposta e criteri individuali di modifica |
| Condizione | Criteri e interpretazione definiti dal professionista, nel rispetto delle protezioni |
| Proposta | Presentare andamento e bisogno di rivalutazione prima di modificare la dose; mantenere separati fatti, riferito e ipotesi |
| Mancanti / eccezioni | Risposta o criteri assenti: modifica non valutabile; nessun +10%, dolore-zero, cut-off PFP o finestra OA trasferiti ad APM |
| Tracciabilità / dubbi | MEN-KU-0041/0046/0121–0124/0130/0137; D11/SC09/GT01/GT03. Nessuna diagnosi di sensibilizzazione o causa del deficit dedotta |

### MEN-REG-009 — Progressione con traguardi

| Campo | Scheda selettiva |
| --- | --- |
| Origine / versione | `moduli-menisco/05-MENISCECTOMIA.md`, v0.2, 19 ottobre, consolidato 20 ottobre |
| Fonte / sezione / grading | Consensus I, SRC-ESSKA-MENISCUS-REHAB-P1-2025, PDF 3–4 / 3004–3005, dopo meniscectomia: ROM/carico tollerati C; carico precoce A; stampelle fino a normalizzazione del cammino D; progressione per traguardi B |
| Enunciato | Valutare versamento, ROM, forza e controllo; la fonte non fornisce cut-off unici per tutti i traguardi |
| Dati necessari | Procedura isolata, protezioni, sintomi/versamento, ROM, forza/controllo pertinenti e cammino |
| Condizione | Compatibilità con indicazioni individuali e traguardi espliciti; tolleranza interpretata clinicamente |
| Proposta | Mostrare quali traguardi sono valutati e quali mancano, senza assegnare un passaggio di fase dal solo calendario |
| Mancanti / eccezioni | Nessun trasferimento della permissività di carico alla sutura; nessun anticipo automatico per il lato laterale o rimozione ausili da una data |
| Tracciabilità / dubbi | MEN-KU-0090/0091/0096 e dati pertinenti; D02/D11, MEN-REG-003. Il rinvio storico a MEN-KU-0047 non trasferisce tempi della riparazione all'APM |

### MEN-REG-010 — Esercizio, domicilio e scelta del supporto

| Campo | Scheda selettiva |
| --- | --- |
| Origine / versione | `moduli-menisco/05-MENISCECTOMIA.md`, v0.2; addendum 19 novembre distinto |
| Fonti / versione / pagine | JOSPT 2018 PDF 24 e 26 / A24 e A26, raccomandazioni B; APM-NUT 2021 PDF 3, 5–10 / stampate corrispondenti; APM-MA 2022 PDF 3–8 / corrispondenti; APM-VIV 2023 PDF 2, 5–8 / 765, 768–771 |
| Grading distinto | B della CPG non trasferito alle revisioni: Nutarelli basso/molto basso, Ma molto basso, Vivekanantha senza nuovo GRADE. APM-DIA è già parte delle evidenze sottostanti e presenta limiti propri |
| Enunciato | Esercizio e programma domiciliare con educazione/progressione; beneficio della supervisione non uniforme, nessuna equivalenza universale né dose ottimale identificata |
| Dati necessari | Protezioni e deficit; obiettivo; esercizio e dose selezionati; comprensione/esecuzione; fattibilità, supporto e risposta |
| Condizione | Programma e dose selezionati dal clinico per il contesto, esecuzione valutata; nessuna scelta automatica dalle medie degli studi |
| Proposta | Preparare materiale da revisionare con campi espliciti; una futura scheda prescrittiva richiede selezione, dose, istruzioni e rivalutazione approvate |
| Mancanti / eccezioni | Dose/protezioni/esecuzione/risposta non valutabili: niente progressione automatica. Nessun numero standard di sedute, controllo a quattro settimane, promessa di riduzione del versamento o protocollo copiato da Ma |
| Tracciabilità / dubbi | MEN-KU-0069–0075/0077–0079/0082/0133/0136; MEN-CAND-APM-001/002/003; AP01–AP07, D11/SC09. MEN-KU-0134/0135 non trasferite come efficacia APM. Addenda P01/P03/P07–P10/P12/P15 separati |

## Schede di supporto e decisioni successive

Valgono gli stessi campi comuni di stato, popolazione, versione della vista e approvazione assente. Non sono obblighi di trattamento del caso iniziale.

### MEN-REG-011 — Stimolazione e rieducazione neuromuscolare

- **Origine/versione:** modulo meniscectomia v0.2. **Fonti:** JOSPT PDF 26 / A26, raccomandazione B, studi II distinti; consensus I PDF 4 / 3005, C per indicazioni APM.
- **Enunciato:** opzione con risultati specifici per trattamento/esito, senza beneficio aggiuntivo certo per tutti. **Dati:** indicazione, attivazione/forza, idoneità, trattamento, parametri e misure di esito.
- **Condizione/proposta:** soltanto se selezionata dal clinico con scheda specifica. **Mancanti/eccezioni:** parametri o idoneità non definiti → non assegnare; NMES, equilibrio e biofeedback non intercambiabili; studio dopo sutura non trasferito.
- **KU/dubbi:** MEN-KU-0076/0087; 0088 esclusa come prova diretta APM; D11. Nessun parametro tecnico introdotto.

### MEN-REG-014 — Readiness multidimensionale

- **Origine/versione:** `moduli-menisco/07-RITORNO-SPORT.md`, v0.1; addendum 19 novembre separato. **Fonti:** consensus II PDF 6 / 3019, C per criteri/tempi e D per attività sport-specifica; JOSPT PDF 18, 21 / A18, A21, modello e test C.
- **Enunciato:** più domini e richieste dell'attività concorrono alla readiness. **Dati:** obiettivo/sport, protezioni, ROM, versamento, forza e performance pertinenti, readiness, fase specifica e giudizio clinico.
- **Condizione/proposta:** checklist con soddisfatto/non soddisfatto/non valutato attribuiti dal clinico. **Mancanti/eccezioni:** requisito necessario non rilevato → readiness non valutabile; nessuna clearance da sola simmetria, fiducia, PROM o tempo, nessun 90%/95% inventato.
- **KU/dubbi:** MEN-KU-0061/0062/0089–0091/0096/0124/0128/0129; D09/B05/S08. Non è il compito del caso iniziale.

### MEN-REG-015 — Tempi indicativi e contesto

- **Origine/versione:** modulo RTS v0.1. **Fonti:** consensus II PDF 6 / 3019, C, finestra riportata 4–12 settimane dopo APM; JOSPT PDF 11–12 / A11–A12, dati osservazionali di coorte distinti dalla raccomandazione.
- **Enunciato:** la finestra è contesto, non data individuale di idoneità. **Dati:** intervento/data, sport, concomitanze, protezioni e readiness MEN-REG-014.
- **Condizione/proposta:** mostrare il contesto della fonte separatamente dall'esito dei criteri. **Mancanti/eccezioni:** nessun RTS alla sesta settimana per il solo fatto di trovarsi nella finestra; nessun anticipo lato-specifico o trasferimento a sutura.
- **KU/dubbi:** MEN-KU-0091/0096/0098–0100; D02/D09. Durata di riabilitazione e RTS finale restano decisioni diverse.

### TRN-REG-002 — Prescrizione tracciabile e calcolo condizionato

- **Origine/versione:** `moduli-trasversali/01-DOSAGGIO.md`, v0.1, 19 ottobre. **Fonti:** SRC-NSCA-ESSENTIALS-2016-ED4, PDF 467–481 / stampate 451–465; manuale senza grading clinico autonomo.
- **Enunciato/dati:** specificare dose, resistenza/unità, variante, arco e condizioni; eventuale %1RM richiede riferimento testato/stimato e metodo/data comparabili. **Condizione/proposta:** calcolo solo dopo scelta clinica e approvazione del contesto, mai ricerca automatica della percentuale.
- **Mancanti/eccezioni:** 1RM assente o incomparabile → nessun calcolo; non derivare kg dal colore della banda, non usare tabella 17.8 come calcolatore, non arrotondare in aumento senza scelta pertinente.
- **KU/dubbi:** TRN-KU-003/004/005; SC04/D11/SC09. Nessuna dose o percentuale è compilata nei tre scenari.

### TRN-REG-004 — Recupero e margine di fatica

- **Origine/versione:** `moduli-trasversali/02-PROGRESSIONE-E-MONITORAGGIO.md`, v0.1, 19 ottobre. **Fonti:** SRC-NSCA-ESSENTIALS-2016-ED4 PDF 481–482 / 465–466; SRC-TURNER-COMFORT-2018 PDF 68–69, 369–371, stampata ebook non affidabile. Nessun grading clinico assegnato.
- **Enunciato/dati:** recupero scelto rispetto a esercizio, obiettivo, dose e prestazione; eventuale sforzo con scala identificata. **Condizione/proposta:** scelta del clinico e revisione della risposta, senza default unico postoperatorio.
- **Mancanti/eccezioni:** per ipertrofia il registro conserva NSCA 30–90 secondi e Turner/Comfort 90–180 secondi come indicazioni differenti; non scegliere per media, maggior durata o mera recenza. Sono intervalli dei manuali, non dosi APM validate. RPE/RIR/dolore non equivalenti.
- **KU/dubbi:** TRN-KU-007/008; SC01/SC02/D11/SC09. È il punto di discordanza documentale usato da KB01-C03; non viene risolto qui.

## Esito della revisione proposto

La completezza dei dati, la validazione della regola, la disponibilità del motore e l'approvazione del piano sono controlli distinti. Per questa consegna tutte le regole restano in bozza e non c'è alcun esito clinico già confermato.

| Situazione | Risultato documentale proposto | Azione esclusa |
| --- | --- | --- |
| Dati sufficienti per la sola istruttoria, regole non approvate | Scheda di revisione completa rispetto al contratto proposto, con lacune prescrittive esplicite | Generare/pubblicare un programma individuale perché i campi sono compilati |
| Dato necessario mancante | Parte dipendente non valutabile; elenco dei dati da chiarire | Riempire con valori medi, zero, assenza di restrizioni o reperti di un altro caso |
| Fonti/dati discordanti che cambiano la scelta | Conservare entrambe le versioni e richiedere revisione della sola parte interessata | Preferire automaticamente fonte recente, dose più alta o più restrittiva, oppure fare una media |
| Requisiti di una decisione successiva non valutati | Quella decisione resta non valutabile | Trattare test non eseguito come superato o come obbligo clinico universale |

Il futuro motore dovrà registrare dati, regole, versioni, fonti e ragione di ciascuna proposta. In caso di modifica successiva del protocollo non alterare i piani già attivi per il solo aggiornamento della KB. Questi sono requisiti proposti/documentati nel progetto, non funzionalità collaudate da questa bozza.

## Rapporto con l'app corrente e prossima consegna

Sul commit base sono presenti piani manuali, bozze, pubblicazione e modelli. La struttura KB esiste, ma non è stata trovata nei percorsi `app/` e `lib/` una logica di generazione che legga `knowledge-base`, gli ID MEN-REG/TRN-REG o le KU. È una ricognizione statica circoscritta, non una prova funzionale né una revisione completa dell'app. Il collegamento questionario → regole validate → bozza tracciabile resta PRO-01. Nessun codice, database, schema macchina o parser modificato.

Prima dell'implementazione occorreranno approvazioni pertinenti, dati minimi e dosi definiti, schema/versionamento concordati e verifiche del motore. I relativi [punti aperti](../punti-aperti.md) sono elencati per riferimento, senza domanda di approvazione in questa sessione. FU-01–FU-08 restano aperti nel documento di prodotto; non sono automaticamente risolti dalle regole di questo pilota.

**Consegna corrente:** materiale in bozza per revisione documentale; commit e condivisione su GitHub autorizzati dall'utente il 26 dicembre. Il check clinico resta sospeso, nessuna regola o dose è approvata per questo solo fatto. Deploy di competenza del collega: effetto Vercel da chiarire prima del push. I risultati attesi degli scenari sono proposti da Codex e richiedono una verifica successiva quando l'utente la richiederà.

[Indice](../README.md) · [Inventario](../bibliografia/01-INVENTARIO-KB.md) · [Scenari](../casi-clinici/01-SCENARI-FITTIZI-APM.md)
