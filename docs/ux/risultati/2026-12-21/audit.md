# RE.HAB · Audit UX del 21 dicembre 2026

## Decisione prima dello Sprint 4

Il professionista può completare il ciclo del piano. Il paziente deve ricostruire la giornata confrontando due parti della pagina. Nessun blocco P0 osservato. Consiglio tre interventi, in ordine di beneficio rispetto al costo.

1. **Riconoscere il destinatario prima di pubblicare**. Basta mantenere un riferimento alla scheda nel punto in cui si decide.
2. **Proteggere le settimane già personalizzate**. Una sola pressione può sostituire più giorni senza un confronto.
3. **Portare oggi in apertura**. È il punto di ingresso per le future sedute e riduce subito il lavoro di lettura sul telefono.

Da preservare la distinzione tra bozza, revisione e versione pubblicata, il controllo clinico che si azzera dopo una modifica, le istruzioni congelate per versione, lo storico e la separazione delle note. La ricerca offre un recupero esplicito, gli inviti identificano il destinatario e spiegano scadenza e mancato invio automatico.

## Ambiente e limiti

[Produzione](https://rehab-pi-one.vercel.app) READY su Vercel e checkout locale **6fdd1af2**, Sprint 1–3. Consultazione online con due account tecnici in contesti separati, accesso e uscita, nessuna modifica applicativa. Una scheda nello studio osservato, nessun articolo di piano nella vista paziente online. Piano attivo verificato in locale.

Chromium headless con Playwright, mouse, tastiera e tocco emulato. Build locale e Supabase Docker su loopback. Copie temporanee dei test area e pazienti estese con controlli di validazione, cancellazione, misure e calendario. **24/24 prove automatiche superate** in circa due minuti. Inviti con account locale già attivo su tutte le dimensioni, senza nuova registrazione via posta. Studi e utenti creati dai test rimossi tramite le routine finali. Screenshot locali mascherati esaminati a 360, 390 e 1366, poi rimossi. Nessuna cattura online.

Valutazione esperta, senza osservazione di utenti, lettore di schermo, dispositivi fisici o misure rappresentative di latenza. Nessuna certificazione WCAG. Gli esiti UX includono criteri qualitativi che la suite funzionale non misura. Le conseguenze ipotizzate non sono incidenti osservati.

## Copertura

F = fisioterapista, P = paziente. D = 1366×768, XL = 1920×1080, M = 390×844, S = 360×800. ✓ superata, ✗ fallita, B bloccata, — non applicabile. Ogni colonna copre i ruoli indicati nella riga.

| [Scenario](../../test/README.md) e ruolo | D | XL | M | S | Riscontro |
|---|---|---|---|---|---|
| UX-01 F/P accesso, studio, uscita | ✓ | ✓ | ✓ | ✓ | Link stabile, sessione terminata, accesso diretto negato dopo uscita. Ritorno tramite link provato online a S, in locale tramite indirizzo. |
| UX-02 F ricerca | ✓ | ✓ | ✓ | ✓ | Zero risultati, campo svuotato, elenco recuperato, ricerca per cognome, archivio e ripristino. |
| UX-03 F invito | ✓ | ✓ | ✓ | ✓ | Email malformata bloccata col focus sul campo, correzione, modifica, generazione, revoca e accettazione in altra sessione. |
| UX-04 F valutazione | ✓ | ✓ | ✓ | ✓ | Annulla e riapri con campo vuoto. Risposta trattenuta, stato annunciato e invio disabilitato. |
| UX-05 F esercizio e due settimane | ✓ | ✓ | ✓ | ✓ | Due sedute, giorni selezionati con spunta, cambio anno, dosi e riposo nel calendario. Vedi R2. |
| UX-06 F/P pubblicazione | ✓ | ✓ | ✓ | ✓ | Bozza invisibile, cambio serie invalida spunta, v1 invariata durante revisione e modifica libreria, v2 pubblicata. Note assenti nella pagina paziente. |
| UX-07 F/P stato piano | ✓ | ✓ | ✓ | ✓ | Conferme esplicative, sospeso, di nuovo visibile, poi assente al ricaricamento. Storico v2 e duplicazione v1 in bozza riusciti. |
| UX-08 P trovare oggi | ✗ | ✗ | ✗ | ✗ | Piano leggibile ma nessun riepilogo di oggi. La prima settimana resta quella aperta per impostazione iniziale. |
| UX-08 P registrare seduta e feedback | — | — | — | — | Sprint 4. Piano popolato online B, percorso eseguito in locale. |
| UX-09 F dialogo, Esc | ✓ | ✓ | ✓ | ✓ | Chiusura e riapertura riuscite. A S anche Invio, otto Tab, focus visibile interno, ritorno al comando e riapertura con tocco. |
| UX-09 P navigazione | ✓ | ✓ | ✓ | ✓ | Link studio e apertura seconda settimana. Dialoghi clinici P non applicabili. |

UX-09 è campionario. Nessuna verifica esaustiva dell'ordine di tabulazione in tutti i dialoghi. Ulteriori controlli locali superati su accesso anonimo, demo ritirata, secondo studio, isolamento fra due professionisti e due pazienti. Online aperte anche libreria autonoma e sezioni della scheda.

### Misure e percorsi

Conteggio di attivazioni, esclusi digitazione, scorrimento e selezione dei valori nei campi. Dalla lista studi bastano 2 azioni per la scheda. Dalla dashboard 4 per creare una scheda e generare l'invito, esclusa la copia. Dalla scheda 3 per salvare una valutazione. Con esercizio già disponibile, 6 per Piano → Nuovo piano → giorno → ripetizione su tutte → verifica → pubblicazione diretta. Passare dalla bozza e riaprire aggiunge 2 azioni, utili in caso di interruzione. Nessuna ragione per eliminare la verifica. Dal selettore paziente 1 apertura più scorrimento e 1 espansione per la seconda settimana. R3 elimina l'espansione per oggi.

Nessun eccesso orizzontale nelle due dashboard online, nel dialogo piano e nella pagina paziente locale misurati. Altezza dashboard F con una scheda, 980 px su D/XL e 1157/1211 su M/S. Prima intestazione settimana a y=675 su desktop e 729 su mobile, alta 44 px. Ultimo pulsante del dialogo a y=727/1027/800/758 su D/XL/M/S durante la scelta giorni. Nessuna sovrapposizione rilevata nei campioni. A S la settimana si dispone su 3+3+1 e il comando di copia va su due righe. Le card e i titoli separano bene i gruppi, ma il calendario arriva dopo tutte le istruzioni.

Controllo visivo e CSS in app/globals.css e app/area/plans. Bordo al passaggio, incavo alla pressione, spunta e aria-pressed per la selezione, pubblicazione grigia prima della verifica. Indicatore di attesa distinto con movimento condizionato. Test dinamico di rete lenta limitato alla valutazione. Il salvataggio segnala interruzioni nel codice, recupero dopo disconnessione e conflitti concorrenti da provare. Nessuna stima dei tempi umani dalla durata della suite.

## Rilievi e accettazione

Ordine per priorità e beneficio atteso rispetto all'impegno. S indica un intervento circoscritto, M coinvolge più stati, L richiede un nuovo flusso. Tutti = D, XL, M, S. File relativi ad app/area. Le righe indicate come codice derivano dall'ispezione del sorgente.

| ID | Scenario | Ruolo e schermata | Dispositivo | Evidenza e problema | Modifica e beneficio | Priorità | Impegno | Riferimento | Criterio di accettazione |
|---|---|---|---|---|---|---|---|---|---|
| R1 | UX-06 | F · Piano | Tutti | Aprire Modifica e scorrere alla spunta. Nel dialogo manca il destinatario. workspace.tsx passa identificativo e collegamento, il controllo cita solo dosi, istruzioni e calendario. Possibile scambio fra schede. | Mostrare nome, discriminante minimo e versione accanto alla conferma. Consente il riscontro senza uscire. | P1 | S | [N5][n], [Physitrack][ph] | Con due omonimi distinguere la scheda al fondo del dialogo a 360 px e da tastiera, anche duplicando. Nessun indirizzo completo aggiuntivo. |
| R2 | UX-05 | F · Giorni | Tutti | Selezionare lunedì nella prima settimana e martedì nella seconda, poi Ripeti. In plans/editor.tsx il codice sostituisce tutti i giorni usando solo i primi sette. La suite ha provato la copia su settimane vuote. | Chiedere conferma solo quando si perdono scelte, indicando settimane interessate. Evita correzioni manuali. | P1 | M | [N3, N5][n], [regole][ux] | Annullando resta martedì, confermando resta lunedì. Settimane vuote in un clic. Verifica clinica azzerata dopo la modifica. |
| R3 | UX-08 | P · Studio | Tutti, soprattutto S/M | Aprire un piano di due settimane. Le dosi precedono il calendario, che riporta solo nomi o Riposo. In plans/program.tsx si apre sempre la settimana di indice zero. Rischio di leggere esercizi di altri giorni. | Mostrare Oggi con data, soli esercizi previsti, dose e accesso alle istruzioni. Espandere la settimana corrente. | P1 | M | [N6][n], [PhysiApp][pa], [MedBridge][mb] | In settimana 2 a 360 px il primo schermo identifica attività o riposo. Verificare anche piano futuro, concluso, sospeso e due piani distinti. |
| R4 | UX-06/08 | F/P · Badge | Tutti | Aprire area e bozza F. Testo 0,76 rem su fondo neutro #63777b/#eaf0ef = 4,09:1 e ambra #a86a05/#fff2d1 = 3,99:1. Inferiori a 4,5:1 per testo piccolo. | Scurire i due testi mantenendo etichette e tinte di stato. Migliora leggibilità. | P1 | S | [WCAG 1.4.3 AA][wc] | Rapporto calcolato ≥4,5:1 in entrambi gli stati. Preservare il bianco su teal attivo, 4,83:1. |
| R5 | UX-05/06 | F · Modulo piano | Tutti | Lasciare un esercizio senza ripetizioni e durata e salvare. Da codice editor.tsx e library.tsx, avviso generico nel footer senza nome né collegamento al campo. | Specificare esercizio e campi, associare errore e portare il focus al primo errore. Riduce la ricerca. | P2 | M | [GOV.UK][gov], [WCAG 3.3.1][err] | Con tre esercizi e il secondo incompleto, identificare il secondo anche da tastiera, correggere e salvare conservando gli altri. |
| R6 | UX-07 | F · Chiusura | Tutti | Piano attivo → Chiudi piano. Testo definitivo corretto, ma Conferma usa lo stesso primario di Riprendi in library.tsx. | Usare Chiudi definitivamente con stile dedicato. Rende distinguibile l'azione irreversibile. | P2 | S | [Regole][ux], [N5][n] | Esc e Annulla preservano piano e bozze. Solo il comando esplicito chiude, anche da tastiera. |
| R7 | UX-04/06 | F · Dialoghi | Tutti | Inserire una valutazione e annullare. Alla riapertura il campo è vuoto come previsto. Anche Esc chiude senza verifica a modulo modificato, da library.tsx. Rischio di perdita accidentale. | Proporre conferma di scarto per lavori lunghi modificati, previa approvazione della variazione alle regole. | P2 | M | [N3][n], [regole][ux] | Esc, X e Annulla equivalenti. Continua conserva i valori, Scarta ripristina. Nessun passaggio aggiuntivo a modulo intatto. |
| R8 | UX-01/08 | P · Stato vuoto | Tutti | Aprire lo studio prima della pubblicazione o dopo sospensione. Solo Nessun piano pubblicato o Piano sospeso, senza indicazione successiva. | Spiegare quando ricontrollare o a chi rivolgersi senza promettere notifiche. | P2 | S | [N1, N10][n] | Testi distinti e azione comprensibile per assenza, sospensione ed errore di caricamento. Nessuna bozza esposta. |
| R9 | UX-05 | F · Settimane | S/M | A 360 px sette giorni su tre righe, settimana seguente separata solo dallo spazio. L'anno è omesso nel pulsante anche al passaggio dicembre/gennaio. | Intestare ciascun gruppo con numero e intervallo comprensivo di anno. Facilita il confronto. | P3 | S | [N6][n], [regole][ux] | Con inizio 29 dicembre identificare entrambe le settimane senza risalire alla data iniziale, target ≥44 px e nessuno scroll laterale. |

## Sprint UX proposto

| Blocco approvabile | Dipendenze | Prova di uscita |
|---|---|---|
| A · Destinatario e decisioni R1, R6 | Scegliere discriminante per omonimi | UX-06/07 con due schede, revisione e duplicazione. |
| B · Programmazione R2, R5, R9 | Nessuna. Condividere il comportamento di conferma con D se approvato. | UX-05/06 su tre esercizi e cambio anno, errore recuperabile e nessuna perdita silenziosa. |
| C · Oggi R3, R8 | Concordare fuso di riferimento e gestione di più piani. Realizzabile prima delle sedute. | UX-07/08 con riposo, giorno attivo e seconda settimana, due professionisti e due sessioni. |
| D · Scarto R7 | Approvazione esplicita della nuova regola | UX-04/09 con mouse, Esc e tocco, ritorno focus e nessuna scrittura involontaria. |
| E · Contrasto R4 | Indipendente, eseguibile subito | Verifica colori calcolati e regressione visiva nei quattro formati. |

Ripetere UX-01–09 dopo l'integrazione, includendo lettore di schermo, rete interrotta e dispositivo reale. Per lo Sprint 4 partire da C, legare ogni riscontro a data e versione eseguita, distinguere zero e valore assente, mantenere il motivo di omissione e verificare un solo invio dopo due tentativi. Decidere prima come trattare una seduta già iniziata al cambio di versione. I futuri protocolli dovrebbero produrre bozze identificate, sempre soggette ad A e B. Queste sono proposte di prodotto derivate dagli [appunti storici](../../../demo-mvp-menisco.md).

### Come leggere i riferimenti

[Nielsen][n] guida il giudizio euristico. [Carbon](https://carbondesignsystem.com/components/inline-loading/usage/) sostiene il feedback contestuale durante le operazioni, [GOV.UK][gov] la correzione vicina ai campi. Sono convenzioni. [Physitrack][ph] documenta l'assegnazione al paziente, [PhysiApp][pa] programmi variabili per settimana, [MedBridge][mb] l'accesso agli esercizi assegnati. La sintesi Oggi è una scelta RE.HAB, senza confronti di prestazione con questi servizi.

Le pagine [Material 3](https://m3.material.io/) e [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility) richiedevano JavaScript nel lettore. Confronto limitato alle indicazioni ufficiali [Android 48 dp](https://developer.android.com/codelabs/jetpack-compose-accessibility) e [Apple 44 pt](https://developer.apple.com/videos/play/wwdc2024/10085/?time=1315). Unità diverse dai 44 px interni. [WCAG 2.2 AA 2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum) indica 24 CSS px con eccezioni. R4 è uno scostamento misurato, R5 richiede verifica assistiva prima di classificare la conformità.

[ux]: ../../ui-ux-guidelines.md
[n]: https://www.nngroup.com/articles/ten-usability-heuristics/
[ph]: https://support.physitrack.com/article/404-lesson-1-step-3-assign-the-program
[pa]: https://support.physiapp.com/article/227-print-your-exercise-programme-from-physiapp
[mb]: https://www.medbridge.com/resources/access/?name=hep-quick-reference.pdf#page=7
[gov]: https://design-system.service.gov.uk/components/error-message/
[wc]: https://www.w3.org/TR/WCAG22/#contrast-minimum
[err]: https://www.w3.org/TR/WCAG22/#error-identification
