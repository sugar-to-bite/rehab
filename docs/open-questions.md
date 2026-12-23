# Decisioni aperte

[Backlog](backlog.md) · [Requisiti](requirements.md) · [Visione](product-vision.md)

## Fu · Otto decisioni cliniche

Tutte le righe sono in attesa di conferma. Per ciascuna registrare esito, eccezioni, esempio di prova, referente e data. Le ipotesi servono alla discussione, senza autorizzare automatismi clinici.

| ID | Ipotesi emersa | Domanda per Fu |
|---|---|---|
| FU-01 | Segnalazioni in dashboard, modifiche del piano solo manuali | Quali condizioni di aderenza, criticità o progresso segnalare, con quale priorità e quando chiuderle? |
| FU-02 | Rivalutazioni a intervalli fissati dal protocollo | Come si stabiliscono scadenze, parametri da ripetere e gestione dei ritardi? |
| FU-03 | Alla scadenza del piano il fisioterapista conferma la dimissione | Cosa vede il paziente in attesa di conferma? Quando prorogare o passare ai consigli statici? |
| FU-04 | Feedback prima e dopo la seduta e segnalazione facoltativa sul singolo esercizio | Quali parametri, scale e campi obbligatori usare? Come registrare dolore, difficoltà, dosi parziali e motivi di omissione? |
| FU-05 | Seduta saltata spostata automaticamente al giorno successivo | Come gestire sovrapposizioni, riposi, più assenze, fine piano e conteggio nell'aderenza? |
| FU-06 | Nessuna modifica autonoma del calendario da parte del paziente | Confermare il vincolo e distinguerlo dallo slittamento automatico FU-05. Quali eccezioni prevedere? |
| FU-07 | Ripresa nella stessa giornata o chiusura anticipata indicando il motivo | Quali progressi salvare? A fine giornata come distinguere seduta completa, parziale e saltata? Come interagisce con FU-05? |
| FU-08 | Progressi completi fin dalla prima versione | Confermare conteggi e aderenza, andamento di dolore e difficoltà, confronto fra valutazioni, obiettivi e traguardi. Quali formule e come mostrare dati mancanti? |

**Materiali per KB-01 e PRO-01** · Concordare con Fu documento pilota (meniscectomia proposta), fonti e versioni, campi del questionario unico, regole, eccezioni, esempi attesi e consigli statici per percorso. Validare il contenuto clinico separatamente dalle otto decisioni. CL-01 resta aperto.

## LEG-01 · Confronto con il legale

**Privacy e consensi completamente aperti. Nessuna soluzione preselezionata.** Le seguenti sono domande da sottoporre al legale prima di trattare dati reali. PIL-01 raccoglie le verifiche successive.

- Quali responsabilità spettano a RE.HAB e alla clinica? Quali finalità, basi del trattamento, informative ed eventuali consensi distinguere? Chi li gestisce, dove e con quali evidenze?
- Quali dati può consultare ogni ruolo? Verificare in particolare la lettura clinica integrale dell'amministratore, lo storico trasferito al nuovo fisioterapista, la visibilità del paziente e i limiti della segreteria.
- Come gestire accessi, registri, sospensioni, richieste degli interessati, conservazione e cancellazione anche dopo dimissione, riattivazione o cessazione del contratto? Come conciliare questi aspetti con la disponibilità continuativa dello storico?
- Quali informazioni includere in inviti ed email? Quali condizioni valgono per fornitori, canali esterni, dati sul dispositivo e indicatori di ritorno o confronto?
- Quali ulteriori valutazioni richiedono generazione dei piani, revisione professionale e utilizzo previsto del prodotto?

## Decisioni di prodotto ancora aperte

- **COMM-01** · Validare con cliniche campione il criterio tariffario, le fasce e il costo percepito alla crescita. Nessun listino definitivo.
- **ORG-01 · Verifica tecnica** · Come isolare in Supabase inviti, recupero e sessioni per account distinti con la stessa email e URL per clinica? Le [cinque decisioni organizzative](sprints/sprint-8.md) sono confermate. La ripartenza pulita riguarda solo l'ambiente locale.
- **ORG-02 · Risolto** · Ruoli cumulabili con attribuzione esplicita nella clinica. Ammessa l'attesa di assegnazione. La segreteria riassegna i pazienti del fisioterapista sospeso.
- **MOD-01** · Definire chi crea, modifica e archivia i modelli condivisi, come migrare quelli personali e come usarli con la generazione obbligatoria.
- **DEMO-03** · Confermare i due KPI di segreteria, periodi e denominatori delle metriche amministrative. Definire in futuro cosa conta come ritorno e come riattivazione.
