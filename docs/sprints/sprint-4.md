# Sprint 4 · Sedute, feedback e monitoraggio

**Pianificato · sviluppo da avviare.** [Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint 3](sprint-3.md)

Obiettivo: partire dalla vista Oggi, consentire al paziente di registrare ciò che ha svolto e far arrivare al fisioterapista un riscontro riferito alla prescrizione originale. Si usano i piani manuali già pubblicati. I requisiti seguenti sono proposti, le prove sono da eseguire.

## S4-A · Esecuzione della seduta

- Dalla vista Oggi mostrare gli esercizi assegnati alla data, con dosi e istruzioni della versione eseguita.
- Distinguere esercizio da compilare, completato, parziale e saltato. Consentire correzioni prima dell’invio.
- Associare la seduta alla scheda, versione e data programmata. Distinguere due piani dello stesso paziente nella stessa giornata.

**Accettazione.** Una giornata di riposo non consente l’avvio. Una revisione in bozza non cambia gli esercizi assegnati. Un piano sospeso o chiuso non consente nuove sedute. Provare due piani simultanei e il passaggio dal 31 dicembre al 1° gennaio.

## S4-B · Feedback del paziente

- Registrare difficoltà e dolore durante ogni esercizio svolto, motivo degli esercizi saltati, dolore dopo la seduta e note facoltative.
- Mostrare il riepilogo prima dell’invio e confermare la registrazione solo dopo il salvataggio. Distinguere un valore zero da una risposta mancante.

**Accettazione.** Con tre esercizi, completarne uno, eseguirne uno in parte e saltare il terzo. Bloccare l’invio senza motivo dello stop e mantenere le altre risposte. Inserire il motivo, inviare e verificare dopo la riapertura che dolore durante e dopo restino distinti.

## S4-C · Monitoraggio del fisioterapista

- Sostituire il segnaposto Feedback nella scheda paziente con storico per data, versione, dosi prescritte, esiti, note e difficoltà.
- Mostrare gli andamenti e i conteggi di sedute previste, inviate, parziali e senza riscontro. Distinguere l’assenza di feedback da una seduta dichiarata saltata.
- Mostrare il periodo e il denominatore degli indicatori. Nessun cambio automatico di fase o prescrizione.

**Accettazione.** Dopo la pubblicazione di v2 lo storico di v1 conserva gli esercizi originali. Verificare su un secondo dispositivo e confrontare i totali con un calendario noto che includa riposo, sospensione e risposte mancanti.

## S4-D · Affidabilità e isolamento

Da sviluppare insieme ai blocchi precedenti. Verificare le autorizzazioni lato database e server, il recupero dei dati non inviati dopo un’interruzione e l’unicità di ogni invio anche con richieste concorrenti.

| Prova | Risultato atteso |
|---|---|
| Doppio clic o risposta persa dopo il salvataggio | Un solo riscontro registrato e una sola voce nello storico |
| Rete interrotta prima dell’invio | Nessun falso successo. È possibile riprovare senza ricompilare i campi |
| Due fisioterapisti nello stesso studio, anche con paziente condiviso | Ognuno consulta solo i riscontri dei propri piani, anche tramite API |
| Due pazienti e tentativo di accesso tramite ID altrui | Lettura e modifica negate. Nessuna nota privata esposta |
| Pubblicazione o sospensione a seduta iniziata | Applicare la decisione concordata senza trasferire risposte su esercizi diversi |

## Decisioni da concordare prima dell’implementazione

1. **Cambio di versione.** Consentire di terminare la seduta iniziata su v1 oppure richiedere una nuova conferma su v2? Definire separatamente il comportamento dopo sospensione o chiusura.
2. **Recuperi.** Quali date passate sono compilabili? Come gestire la correzione di un invio già confermato?
3. **Questionario.** Confermare con il fisioterapista scale, campi obbligatori e quantità effettive da registrare per gli esercizi parziali.
4. **Aderenza.** Definire il peso delle sedute parziali e il trattamento dei giorni sospesi. Tenere separati tasso di risposta e completamento degli esercizi.

## Verifica di fine sprint

- Estendere i test SQL di isolamento e Playwright con sessioni distinte su desktop e mobile. Usare dati fittizi e rimuovere soltanto le fixture della prova.
- Ripetere i flussi degli sprint precedenti, le prove di rete e i controlli di accessibilità. Registrare comandi, ambiente, risultati e limiti nella scheda a fine lavoro.
- Aggiornare [scenari UX](../ux/test/README.md), backlog e roadmap. Riferimenti di partenza: [prototipo ritirato](../demo-mvp-menisco.md) e [audit](../ux/risultati/2026-12-21/audit.md).

Restano fuori dallo sprint la generazione da protocollo, gli adattamenti clinici automatici e l’utilizzo di dati reali.
