# Scenari di verifica UX

Usa gli identificativi per collegare ciascuna prova ai risultati. Per nuovi scenari aggiungi un file Markdown in questa cartella con prerequisiti, ruolo, passaggi e risultato atteso. Registra gli esiti nella cartella [risultati](../risultati/README.md).

| ID | Ruolo | Prova | Risultato atteso |
|---|---|---|---|
| UX-01 | Entrambi | Accedere, aprire uno studio, tornare all’elenco e uscire | La destinazione è chiara. I link mantengono l’etichetta e l’uscita termina la sessione. |
| UX-02 | Fisioterapista | Cercare un paziente, provare una ricerca senza esito e cancellare il filtro | È chiaro come recuperare l’elenco e aprire la scheda corretta. |
| UX-03 | Fisioterapista | Aggiungere un paziente fittizio, correggere un dato non valido e generare un invito | Gli errori sono associati ai campi e il destinatario è riconoscibile prima della condivisione. |
| UX-04 | Fisioterapista | Aprire, annullare e salvare una valutazione privata | Annullare scarta le modifiche. Salvare mostra l’attesa e impedisce invii doppi. |
| UX-05 | Fisioterapista | Creare un esercizio, assegnarlo a un piano e programmare due settimane | Dosi, giorni selezionati e giorni di riposo sono distinguibili anche su schermo stretto. |
| UX-06 | Entrambi | Salvare una bozza, pubblicarla, creare una revisione e confrontare le due viste | Il paziente vede solo la versione pubblicata. Modificare i dati azzera la conferma di revisione. |
| UX-07 | Entrambi | Sospendere, riprendere e chiudere un piano di prova | Le conseguenze sono chiare prima della conferma. La vista paziente rispecchia lo stato dopo il ricaricamento. |
| UX-08 | Paziente | Individuare seduta, istruzioni e calendario dal telefono | Il paziente distingue cosa fare, quando e con quale dose, senza scorrimento orizzontale. |
| UX-09 | Entrambi | Navigare con tastiera, aprire e chiudere dialoghi, ripetere con tocco | Focus visibile e ordinato, ritorno al comando iniziale, pulsanti raggiungibili. |

Consulta anche gli [scenari del prototipo ritirato](../../demo-mvp-menisco.md) per pianificare le prove future su sedute e feedback.

[UX-10S · Sedute e feedback](sedute.md)

[UX-12 · Modelli personali](modelli.md)

[UX-14 · Account e accessi](accessi.md)
