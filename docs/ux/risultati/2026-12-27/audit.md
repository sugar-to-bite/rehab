# S9-12 · Collaudo della demo commerciale

[Sprint 9](../../../sprints/sprint-9.md) · [Scaletta](../../../visione-demo.md) · [Comandi di prova](../../../../scripts/clinics/README.md#s9-12--prova-della-demo)

27 dicembre 2026 · Windows, Node 24, Next dev su 127.0.0.1:3119, Chromium Playwright e Supabase locale rehab-demo. Base Git `c603e795` con modifiche locali S9-09–12. Solo dati fittizi di Aurora e Bosco. Verifica mirata della demo, senza rilascio remoto.

## Tempi

**Aurora 11 min 33,4 s** con pause, entro la finestra prevista di 10–15 minuti. **Bosco 47,3 s** senza pause. Totali calcolati prima degli arrotondamenti.

La modalità guidata include 630 secondi di pause programmate per le spiegazioni, distribuiti su 18 schermate. Il cronometro include login e transizioni. La prova rapida esegue le stesse azioni senza pause. I tempi descrivono una simulazione automatizzata, senza relatore o pubblico. I test SQL e le regressioni sono separati dal cronometro.

| Tappa | Aurora guidata | Bosco rapida | Controllo |
|---|---:|---:|---|
| 1 · Amministrazione | 74,2 s | 3,2 s | Sei mesi di aperture e chiusure, conteggi per clinica |
| 2 · Accoglienza | 84,3 s | 6,8 s | Anagrafica simulata, conferma di scarto, accesso senza piano |
| 3 · Fisioterapista | 126,3 s | 6,8 s | Ricerca di Alex, due pubblicazioni, ritorno con filtri |
| 4 · Paziente | 165,4 s | 7,6 s | Oggi, istruzioni, calendario, progressi, percorso, profilo e contatti |
| 5 · Trasferimento | 93,4 s | 9,2 s | Conferma per Alex, avviso di Giulia, accesso limitato agli assegnati |
| 6 · Rientro | 101,4 s | 10,0 s | Due percorsi di Giulia e riattivazione simulata sulla scheda di paziente10 |
| 7 · Chiusura | 48,3 s | 3,6 s | Separazione degli esempi commerciali dai dati calcolati |

## Esiti per intervento

| ID | Esito e limiti |
|---|---|
| S9-01 | Navigazione per ruolo e da tastiera, ritorno del focus, stati vuoti e accesso simulato con richiesta in attesa ed errore. Nessun overflow orizzontale nelle viste campionate. |
| S9-02 | Nome e logo coerenti per le due sedi. Controllata l’anteprima HTML locale dell’invito, senza invio. La consegna via email è fuori prova. |
| S9-03 | Verificati i cinque collegamenti esterni senza attivarli, l’accesso dopo dimissione, la validazione del telefono, la modifica e il ripristino degli orari. |
| S9-04 | Aurora con 15 pazienti, 3 fisioterapisti, 8 programmi attivi e 3 conclusi. Bosco con 15, 2, 7 e 4. Controllati i due intervalli e la sola lettura admin. Percentuali da approvare. |
| S9-05 | Cinque grafici con etichetta individuale «Anteprima · dati fittizi». Nessuna formula di fidelizzazione approvata. |
| S9-06 | La segreteria vede due conteggi e le anagrafiche. Provate scadenze, pausa e isolamento con rollback. Conferma dei KPI ancora aperta. |
| S9-07 | Attività dei quattro fisioterapisti, avvisi e assegnazioni coerenti. La priorità clinica resta illustrativa. |
| S9-08 | Ricerca, filtri, apertura della scheda e storico verificati per entrambe le sedi. Revoca sul database con sessioni valide. |
| S9-09 | Calendario futuro, profilo e contatti separati, attesa e dimissione simulata. Per pausa e riposo valgono le prove isolate di S9-09. |
| S9-10 | Ultimi tre feedback, espansione dello storico da tastiera, pubblicazioni e separazione delle anteprime. La prova SQL esclude bozze e note private. |
| S9-11 | Storico locale già popolato. Nessun reset durante il collaudo. I due ripristini con Auth simulata sono documentati in S9-11. |
| S9-12 | Cronometraggio, autorizzazioni e regressioni nel perimetro descritto. |

## Permessi e simulazioni

- [Matrice S8-11](../../../../scripts/clinics/test-permissions.mjs) e [controlli SQL](../../../../scripts/clinics/check-permissions.sql) superati. Dieci combinazioni tra cliniche e profili, inclusi diniego fra sedi, accesso alle sole schede assegnate, sospensione e revoca.
- Nel [browser](../../../../scripts/clinics/test-tour.mjs) i moduli di registrazione, trasferimento e riattivazione sono stati compilati e annullati. La schermata di revisione usa l’avviso già presente per Giulia. I test [inviti](../../../../scripts/clinics/check-invites.sql) e [flusso completo](../../../../scripts/clinics/check-tour.sql) hanno eseguito le scritture con ruolo authenticated e rollback. Per Alex sono stati confrontati piano e sedute prima e dopo il trasferimento, verificando il diniego al primo fisioterapista e la lettura dell’avviso da parte del secondo. Per paziente10 sono stati controllati ID, account, assegnazione e conservazione del piano chiuso.
- [Accesso e invito](../../../../scripts/clinics/test-tour-access.mjs) provati con un’identità inesistente e un invito sintetico. Registrate normali sessioni locali. Nessun messaggio esterno.

## Problemi individuati e correzioni

1. Il pulsante di chiusura del popup risultava più stretto di 44 px. Impostata una larghezza minima di 44 px per i pulsanti standard e ripetuti i controlli.
2. Nella vista Progressi di Alex, 30 risposte precedevano le azioni recenti. Ora le prime tre sono visibili, le altre 27 si possono aprire e richiudere da tastiera.
3. La prima versione della prova automatica si fermava all’inizio della sezione commerciale. Corretto lo scorrimento del test per inquadrare le cinque etichette insieme.

Controlli su finestre da 320, 390, 820 e 1366 px, fino a 1440 px nelle regressioni. Il controllo automatico delle dimensioni riguarda i comandi visibili nei punti di prova. Contrasto minimo 5,11:1 nel campione di badge e collegamenti con sfondo esplicito. Restano da verificare dispositivi fisici, tecnologie assistive e tempi con relatore. Nessuna validazione clinica o legale.

## Regressioni

Superati i test locali di Sintesi, pazienti, attività, home paziente, dashboard, metriche di segreteria e contatti. Ripristinati gli orari originali dopo la modifica. Superati ESLint, TypeScript e git diff --check. Ripetuta separatamente la tappa 7 nelle due sedi dopo la correzione dello scorrimento. Verificati in Chromium il caricamento delle 36 schermate della guida offline locale e la navigazione anche a 320 px.
