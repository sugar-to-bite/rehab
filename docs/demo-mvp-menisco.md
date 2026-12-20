# Appunti dal prototipo del menisco

Prototipo ritirato il 20 dicembre 2026. Il codice e i quattro scenari Playwright originali restano consultabili nella cronologia Git al commit `3e99f876`. Le sezioni da “Obiettivo” in poi descrivono il prototipo storico.

## Prossimo sviluppo consigliato · seduta e feedback

Lo Sprint 3 copre già piano, dosi, calendario, versioni e pubblicazione. Il passaggio ancora da costruire va dalla seduta del giorno al riscontro del fisioterapista.

| Priorità | Funzionalità da recuperare | Prova di accettazione |
|---|---|---|
| 1 | Aprire la seduta dal calendario del paziente | Mostrare solo gli esercizi assegnati alla data. Nessun invio in un giorno di riposo o con un piano sospeso. |
| 1 | Registrare esito, difficoltà e dolore durante ogni esercizio | Saltare il primo esercizio e provare a inviare senza motivo. Bloccare l’invio, poi accettare “Attrezzatura assente”. Distinguere il dolore zero dal campo vuoto. |
| 1 | Inviare il riepilogo con dolore dopo la seduta | Registrare difficoltà diverse e dolore 3/10 durante, 4/10 dopo. Verificare che il riepilogo conservi entrambe le misurazioni. |
| 1 | Consultare i feedback nella scheda paziente | Su un secondo dispositivo verificare data, versione, motivo dello stop ed esiti. Dopo due ricaricamenti deve comparire una sola seduta. |
| 2 | Visualizzare l’avanzamento per fase | Chiedere al fisioterapista quali indicatori mostrare e come trattare le sedute parziali. Lasciare al professionista la conferma del cambio di fase. |

## Regressioni da mantenere o aggiungere

- **Cambio d’anno.** Iniziare il 29 dicembre, assegnare giorni in dicembre e gennaio e confrontare le date nelle due viste, anche su mobile.
- **Modifiche.** Annullamento ed Escape devono scartare i cambiamenti. Dopo una modifica, anche solo alla data, richiedere nuovamente la conferma di pubblicazione.
- **Versioni.** Associare il feedback alla seduta e alla versione pubblicata eseguita. Pubblicare v2 e controllare che il riepilogo di v1 conservi i dosaggi originali. Decidere come gestire una seduta già iniziata quando cambia il piano.
- **Isolamento.** Ripetere la prova anche con due professionisti che seguono lo stesso paziente. Verificare tramite interfaccia e API che ciascuno legga solo i feedback delle proprie assegnazioni.
- **Invio interrotto.** Simulare perdita di rete e doppio clic. Conservare i dati inseriti e impedire duplicati al nuovo tentativo.

I punteggi sono esempi di test. Non definiscono soglie cliniche. Per le prove usare sessioni separate e dati temporanei, senza portare nell’app il selettore di ruolo o il comando di ripristino del prototipo.

## Obiettivo

Validare un flusso dimostrativo completo nel quale il fisioterapista registra il quadro clinico, prepara e pubblica un piano, mentre il paziente consulta il calendario, esegue una sessione e invia il feedback.

## Scenario

La demo utilizza un paziente, un piano e contenuti clinici interamente fittizi. Non costituisce un protocollo terapeutico e non deve essere utilizzata con dati reali.

## Flusso da mostrare

1. Aprire la vista fisioterapista.
2. Consultare o modificare il quadro clinico strutturato.
3. Aprire `Info piano` o `Esercizi settimana` e avviare `Crea piano`.
4. Rivedere i dati precompilati e scegliere se salvare la bozza oppure verificare e pubblicare direttamente il piano.
5. Se salvato come bozza, consultare le due sezioni in modalità read-only ed eventualmente modificarle tramite l'azione dedicata.
6. Confermare e pubblicare il piano dalla bozza, se non già pubblicato durante la creazione.
7. Passare alla vista paziente.
8. Consultare piano e calendario.
9. Registrare esito, dolore e difficoltà per ogni esercizio.
10. Inviare il riepilogo della sessione.
11. Tornare alla vista fisioterapista e verificare il feedback ricevuto.

## Criteri di verifica

- Il piano non è disponibile al paziente prima della pubblicazione.
- Le tab `Info piano` ed `Esercizi settimana` sono read-only fuori dalla modalità modifica.
- Il salvataggio della bozza e la pubblicazione sono azioni distinte.
- Le modifiche della scheda e lo stato della demo resistono al ricaricamento della pagina.
- Un esercizio saltato richiede un motivo.
- Il feedback inviato compare nella sezione del fisioterapista.
- Il comando di ripristino riporta la demo allo stato iniziale.

## Limiti intenzionali

- Nessuna autenticazione o autorizzazione.
- Nessun backend o database.
- Nessun dato clinico reale.
- Nessuna generazione automatica del piano.
- Persistenza limitata al `localStorage` del browser.
