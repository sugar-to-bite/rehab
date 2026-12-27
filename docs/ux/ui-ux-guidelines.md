# Linee guida UI/UX di RE.HAB

Questo documento è il riferimento condiviso per ogni sviluppo UI/UX dell'app. Prima di introdurre o modificare schermate, componenti, testi o flussi, verificare la coerenza con queste regole e aggiornare il documento quando emerge una nuova decisione riutilizzabile.

## Principi

- Rendere sempre evidente se l'utente sta consultando, modificando o pubblicando dati.
- Privilegiare chiarezza clinica, tracciabilità e prevenzione degli errori rispetto alla velocità percepita.
- Mostrare una sola azione primaria per contesto; le azioni secondarie non devono competere visivamente.
- Usare termini concreti che descrivano l'effetto: `Salva bozza`, `Approva e pubblica`, `Annulla`.
- Non usare `Salva` quando l'azione rende dati visibili al paziente.
- Il paziente vede solo contenuti esplicitamente approvati e pubblicati dal professionista.

## Regole per il nuovo percorso in clinica

Applicare ai prossimi sviluppi i [requisiti per ruolo](../requirements.md). Le regole seguenti prevalgono sui flussi storici di creazione manuale e selezione dello studio.

- Mantenere visibile l'identità della clinica e la firma discreta Powered by RE.HAB. Verificare contrasto e leggibilità anche con i colori della struttura.
- Separare anteprime e dati calcolati. Ogni grafico dimostrativo reca una dicitura visibile come «Anteprima · dati fittizi».
- Dare priorità alle attività nella dashboard del fisioterapista. Tenere l'elenco assegnati nella tab Pazienti. Riservare Oggi alla seduta odierna e separare calendario, progressi e panoramica.
- Guidare la seduta un esercizio alla volta. Mostrare il tempo anche visivamente, con comandi di pausa e ripresa. Dopo la dimissione distinguere chiaramente i consigli statici dalle sedute attive.
- Per gli inviti paziente offrire solo l'email. Indicare quando un contatto apre un servizio esterno.
- La creazione del piano parte dalla valutazione unica. Mostrare origine e versione della bozza generata, consentire correzioni e richiedere approvazione esplicita. Nessun avvio manuale da zero nel nuovo flusso.
- Decisione di Fulvio del 26 dicembre 2026: i dati che alimentano logiche devono avere risposte chiuse; le misure conservano valori numerici strutturati, unità e metodo. Sostituire i free text decisionali e riservare le note narrative alla documentazione, senza effetti automatici. Prevedere sconosciuto/non rilevato/non applicabile quando pertinenti, dipendenze e controlli fra risposte; non inventare categorie o cut-off clinici. Conversione del prototipo ancora da implementare, tracciata in PRO-01.

## Stati dei contenuti clinici

Ogni contenuto modificabile deve rendere visibile il proprio stato:

- **Nessun contenuto**: empty state con spiegazione breve e CTA di creazione.
- **Bozza**: badge ambra; non visibile al paziente.
- **Pubblicato/attivo**: badge verde con numero di versione, quando applicabile.
- **Revisione in corso**: badge blu; la versione pubblicata precedente resta disponibile al paziente.
- **Errore o attenzione clinica**: corallo/rosso, accompagnato da testo e non comunicato solo tramite colore.

## Consultazione e modifica

- Le schermate di dettaglio sono read-only per impostazione predefinita.
- Il comando `Modifica` è posizionato in alto a destra del pannello interessato.
- La modalità modifica sostituisce `Modifica` con `Annulla` e `Salva bozza`.
- `Annulla` ripristina l'ultima versione salvata senza effetti esterni. Nei moduli clinici modificati chiedere prima se continuare o scartare. Non chiedere conferma a modulo invariato.
- Campi read-only sono mostrati come testo strutturato, non come input disabilitati.
- Una modifica a un contenuto già pubblicato crea una bozza/revisione; non modifica silenziosamente ciò che vede il paziente.

## Creazione e pubblicazione dei piani

1. In assenza di piano, mostrare `Crea piano` nelle sezioni pertinenti.
2. La creazione apre un popup modale dedicato con informazioni del piano ed esercizi della prima settimana, mantenendo visibile il contesto sottostante.
3. I valori suggeriti o dimostrativi possono essere precompilati, ma devono restare modificabili e dichiarati.
4. Nel popup di creazione sono sempre disponibili sia `Salva bozza` sia `Approva e pubblica`, così il professionista può scegliere se interrompere il flusso o completarlo direttamente.
5. `Salva bozza` porta alle viste read-only senza rendere il piano visibile al paziente.
6. `Approva e pubblica` è l'azione primaria e richiede un check esplicito di avvenuta verifica clinica; resta disabilitata finché il check non è selezionato.
7. La pubblicazione genera una versione e una voce nel log delle modifiche.
8. Accanto alla verifica clinica mantenere visibili nome, codice breve della scheda e versione di destinazione, anche durante una duplicazione. Evitare di ripetere l’indirizzo email.
9. Prima di copiare la prima settimana sulle altre, chiedere conferma solo se verranno eliminati giorni selezionati. Indicare le settimane interessate e consentire di annullare senza modifiche.
10. Intestare ciascuna settimana con numero e intervallo completo di anno, anche su mobile.
11. Associare gli errori ai campi, identificare l’esercizio per posizione e nome e portare il focus al primo errore senza perdere i valori inseriti.

## Riutilizzo dei piani

- Mostrare il modello e la sua versione al professionista. Prima di applicarlo, mostrare anteprima, data di inizio ed eventuali differenze dalla libreria.
- Trasferire solo esercizi della libreria, dosi numeriche e giorni relativi. Richiedere un nome nuovo e tenere separati i testi della scheda.
- Creare sempre una bozza, chiedere conferma per una revisione ed evitare la sovrascrittura di una bozza esistente. Modificare o archiviare un modello lascia invariati i piani derivati.

## Giornata del paziente

- Aprire lo studio con la data odierna e i soli esercizi previsti oggi, raggruppati per piano pubblicato, con dose, precauzioni e collegamento alle istruzioni.
- Distinguere riposo, calendario futuro o terminato e sospensione. Aprire il calendario sulla settimana corrente. Usare il fuso Europe/Rome come nell’editor.
- In assenza di piano, durante una sospensione o in caso di errore, spiegare il prossimo passo senza promettere notifiche.

## Account e accessi

- Tenere separati permessi amministrativi e funzioni cliniche. Mostrare lo studio interessato e distinguere revoca di un invito, sospensione del membro e fine dell’assegnazione.
- Prima della conferma indicare destinatario, accessi che si perdono, conseguenze sui piani e possibilità di ripristino. La riattivazione non riavvia i piani sospesi.
- Per il recupero password usare lo stesso messaggio di richiesta per indirizzi presenti e assenti. Non mostrare link personali o token nel registro.

- Per i codici monouso indicare durata, attesa per il reinvio e come procedere da un altro dispositivo. Distinguere invio e ricezione.

## Gerarchia delle azioni

- Al passaggio del mouse evidenziare il bordo. Alla pressione mostrare un effetto incavo. Per una selezione persistente usare una spunta e lo stato accessibile corrispondente.
- Per aprire una pagina usare un link. Mantenere l’etichetta stabile durante la navigazione, senza indicatore di caricamento nel link. Lo stesso vale per il cambio di sezione e l’apertura di un dialogo.
- Per operazioni come salvataggio, pubblicazione, inviti e autenticazione mostrare sul pulsante lo stato di avanzamento finché si attende il risultato. Bloccare gli invii duplicati e distinguere l’attesa dai comandi disabilitati. Rispettare la preferenza di movimento ridotto.

- **Primaria**: sfondo teal; una sola per area decisionale.
- **Secondaria**: fondo bianco e bordo neutro, per esempio `Modifica`.
- **Terziaria**: stile ghost, per esempio `Annulla`.
- Le azioni di salvataggio negli editor lunghi restano visibili in una barra inferiore sticky.
- Quando `Salva bozza` e `Approva e pubblica` convivono, la pubblicazione è primaria e il salvataggio della bozza è secondario.
- Le azioni distruttive richiedono stile e conferma dedicati. Usare un’etichetta esplicita come `Chiudi definitivamente` e un colore distinto dal primario.

## Popup e azioni contestuali

- Le azioni contestuali che avviano un flusso composto o multi-sezione, come `Crea piano`, aprono un popup modale senza sostituire la pagina di provenienza.
- Le modifiche brevi e circoscritte possono restare inline quando il contesto è già completamente visibile.
- Navigazione, cambio tab e consultazione non aprono popup.
- Il popup contiene titolo esplicito, contesto, azione primaria, `Annulla` e comando di chiusura.
- `Esc`, `Annulla` e chiusura tramite icona hanno lo stesso effetto e non salvano modifiche.
- Durante l'apertura il focus entra nel popup, resta confinato al suo interno e torna all'azione di origine alla chiusura.
- Lo sfondo viene oscurato e non è interagibile; il contenuto del popup può scorrere indipendentemente.
- Evitare popup per semplici messaggi di successo: usare feedback inline o toast non bloccanti.

## Struttura visiva

- Per tutte le aree cliniche adottare [C · Sintesi](s9-01/c.png). Usare griglia compatta, superfici chiare, blu scuro per titoli e dato principale, azioni primarie teal, raggi di 6 px e numeri tabulari nei riepiloghi. Conservare colori semantici, testo e contrasto con ogni personalizzazione.
- Per il personale usare la barra laterale su desktop e una navigazione compatta in alto su schermi stretti. Per il paziente usare la barra inferiore con icone ed etichette Oggi, Prossime sedute, Progressi e Percorso. Evitare che la barra copra comandi o focus.

- Header del pannello: titolo a sinistra; stato e azioni a destra.
- Contenuti raggruppati in card con bordo leggero, raggio coerente e spaziatura regolare.
- Etichette brevi sopra i valori; contenuto leggibile sotto.
- Empty state con icona, titolo, descrizione e una CTA.
- Usare gli stessi componenti per badge, pulsanti, campi, note informative ed empty state in tutta l'app.

## Linguaggio

- Testi brevi, diretti e non ambigui.
- Distinguere sempre tra `bozza`, `approvato` e `pubblicato`.
- Dichiarare chiaramente dati fittizi, suggerimenti automatici e contenuti non ancora verificati.
- Evitare linguaggio che faccia sembrare automatica una decisione clinica.

## Accessibilità e responsive

- Target interattivi di almeno 44 px.
- Label associate a ogni input; icone decorative escluse dalle tecnologie assistive.
- Focus visibile e navigazione completa da tastiera.
- Contrasto sufficiente e significato mai affidato al solo colore.
- Per il testo piccolo dei badge verificare un rapporto di contrasto di almeno 4,5:1 sullo sfondo effettivo.
- Su mobile, griglie e barre di azione diventano verticali senza perdere gerarchia o contesto.

## Tracciabilità

- Registrare creazione, salvataggio, approvazione, pubblicazione e revisione.
- Mostrare autore, data e versione per i contenuti clinici pubblicati.
- Non sovrascrivere una versione pubblicata mentre esiste una revisione in bozza.

## Riferimenti di prodotto

- [GOV.UK Design System · Pulsanti e link](https://design-system.service.gov.uk/components/button/)
- [IBM Carbon · Indicatori di attesa nelle azioni](https://carbondesignsystem.com/components/inline-loading/usage/)
- [W3C · Messaggi di stato accessibili](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

Il modello generale prende spunto dai flussi professionista-paziente di Physitrack/PhysiApp e MedBridge: il professionista prepara e assegna il programma; il paziente consulta ed esegue esclusivamente il programma pubblicato.
