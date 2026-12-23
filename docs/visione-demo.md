# RE.HAB · La prossima demo in clinica

**Visione concordata il 23 dicembre 2026.** Il percorso seguente è l’obiettivo della demo. Implementazione, verifica funzionale e rilascio restano da confermare. La prova tecnica con dati fittizi è un passo preparatorio.

## Un paziente, quattro punti di vista

**Fase 2 · Demo commerciale.** Usare Alex e un secondo paziente fittizio, due fisioterapisti e account separati per ruolo. Mostrare il nome e i colori della clinica con firma Powered by RE.HAB. Per le funzionalità delle fasi successive usare solo esempi dichiarati come anteprime.

| Momento | Chi agisce | Cosa mostrare |
|---|---|---|
| Attivazione | RE.HAB e amministratore | Clinica e account iniziali predisposti alla vendita. L'amministratore gestisce il personale e aggiorna i recapiti. |
| Accoglienza | Segreteria | Registra Alex, lo assegna e lo invita solo via email. Mostra due indicatori operativi senza dati clinici. |
| Presa in carico | Fisioterapista | Apre le attività, trova Alex nella tab Pazienti e consulta la valutazione unica. |
| Seduta | Alex | Entra anche senza piano. Con un piano di esempio esplora Oggi, Prossime sedute, Progressi e Percorso. |
| Continuità | Segreteria e nuovo fisioterapista | Cambiano l'assegnazione mantenendo il piano. Il nuovo professionista riceve la richiesta di revisione. |
| Ritorno | Alex e segreteria | Dopo la dimissione Alex ritrova consigli, storico e contatti. Contatta la clinica all'esterno. La segreteria riattiva la scheda per un nuovo percorso. |
| Valore per la clinica | Amministratore | Distingue risultati operativi dalle anteprime di fidelizzazione, ritorno, riattivazione e confronti. Può consultare le schede in lettura nel modello previsto, soggetto a LEG-01. |

**Fase 3 · DEMO-02.** Aggiungere generazione reale da regole comuni, verifica, modifica, pubblicazione ed email di notifica distinta dall'invito. La seduta guidata effettiva arriva in fase 4.

## Dai documenti tecnici alla bozza

1. **KB-01 · Inventario.** Partire dai documenti tecnici già prodotti dal collaboratore Fu tramite Codex. Registrare titolo, versione, autore, sezione, ambito e lacune. Scegliere insieme un caso pilota. Il backlog propone la meniscectomia.
2. **KB-01 · Revisione.** Per ogni regola riportare dati richiesti, condizioni, proposta, eccezioni e riferimento puntuale. Segnalare le ambiguità al fisioterapista. Tenere separate le regole proposte da quelle validate.
3. **PRO-01 · Generazione.** Collegare i campi della valutazione alle regole validate. Conservare nella bozza la versione delle fonti e il motivo di ogni scelta. Se mancano dati necessari o le fonti sono in conflitto, indicare cosa chiarire e sospendere la parte interessata.
4. **PRO-01 · Controllo.** Confrontare la bozza con il risultato atteso dal professionista su casi fittizi. Ogni modifica dopo l’approvazione richiede un nuovo controllo prima dell’invio. Il paziente vede soltanto la versione inviata.

## Come capire se la demo è riuscita

- **DEMO-01** · Provare assegnazione e accesso da telefono. Il secondo fisioterapista non vede la scheda di Alex e la segreteria non accede alla valutazione.
- **DEMO-02** · Provare un caso completo, uno incompleto e uno con regole discordanti. Verificare che nessuna bozza arrivi al paziente e che il piano ricevuto coincida con quello approvato.
- **DEMO-03** · Controllare le panoramiche prima e dopo l’invio. Un admin senza altri ruoli non può modificare schede o piani. Verificare che ogni grafico dimostrativo sia riconoscibile anche isolatamente.

Restano da concordare il documento pilota, i campi obbligatori, le formule degli indicatori e le [decisioni cliniche](open-questions.md). Usare dati fittizi. Per i dati reali resta aperto PIL-01.

[Roadmap](roadmap.md) · [Backlog](backlog.md)
