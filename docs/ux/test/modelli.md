# UX-12 · Modelli personali

**Ambiente.** Dati fittizi, due studi, due fisioterapisti e due schede nello stesso studio, con un paziente condiviso. Ripetere da desktop e da mobile. Usare sessioni distinte.

| Passaggio | Risultato atteso |
|---|---|
| Aprire Modelli personali dallo studio. Aprire Crea modello, uscire con Esc e riaprire. | Il focus torna al pulsante. Il modello richiede nome, almeno un esercizio, dose e giorni. |
| Creare un modello di due settimane con giorni 1 e 8. Cercarlo per nome. | L’anteprima riporta giorni relativi e dosi, senza data o paziente. |
| Salvare come modello un piano pubblicato con una nota distintiva e carico libero. | Viene richiesto un nuovo nome. Si usano le istruzioni della libreria. Nota e carico restano sulla scheda originale. |
| Modificare le istruzioni in libreria. Dalla seconda scheda scegliere Piano → Crea piano da modello, con inizio il 31 dicembre. | Si leggono il testo originale e quello corrente. Occorre confermare le differenze. L’anteprima riporta 31 dicembre e 7 gennaio dell’anno successivo. |
| Creare la bozza, personalizzarla, controllare la vista del paziente e pubblicarla. | Prima della pubblicazione resta visibile solo il piano precedentemente approvato, se presente. Il professionista vede nome e versione del modello. |
| Provare una revisione a piano attivo e annullare. Riprovare con una bozza o una sospensione. | La revisione richiede conferma. La bozza non viene sostituita. Il piano sospeso non consente l’applicazione. |
| Registrare una seduta, modificare il modello, archiviarlo e ripristinarlo. | Le versioni precedenti sono leggibili. La prescrizione pubblicata e il feedback non cambiano. |
| Aprire lo stesso studio come collega e poi un altro studio come autore. | Nessun modello dell’altra combinazione autore–studio è disponibile. |

Per i test e i limiti consultare lo [Sprint 5](../../sprints/sprint-5.md).

## Verifiche manuali trasferite al backlog

- [ ] **UX-12** · Su telefono reale ripetere i passaggi sopra, controllando tastiera, scorrimento, date e conferme.
- [ ] **UX-13** · Con VoiceOver o TalkBack verificare nomi e versioni, dosi, giorni selezionati, differenze tra testi, conferme e ritorno del focus.

Registrare dispositivo, browser, data, esito ed eventuali anomalie.
