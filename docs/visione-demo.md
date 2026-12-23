# RE.HAB · La prossima demo in clinica

**Visione concordata il 23 dicembre 2026.** Il percorso seguente è l’obiettivo della demo. Implementazione, verifica funzionale e rilascio restano da confermare. La prova tecnica con dati fittizi è un passo preparatorio.

## Un paziente, quattro punti di vista

Seguiamo lo stesso paziente fittizio, Alex, dall’ingresso in studio alla prima apertura del piano. Per la prova prepariamo anche un secondo fisioterapista e un secondo paziente, così possiamo controllare chi vede cosa.

| Momento | Chi agisce | Cosa deve poter mostrare |
| --- | --- | --- |
| Accoglienza | Segreteria | Crea o invita un fisioterapista, registra Alex con i soli dati di base e lo assegna al professionista. |
| Accesso | Segreteria e paziente | La segreteria aiuta Alex a entrare da telefono tramite email con link o QR. Alex può accedere anche se il piano è ancora in preparazione. |
| Valutazione | Fisioterapista | Trova Alex tra gli assegnati, compila i dati clinici e registra la valutazione. |
| Generazione | Applicazione | Genera automaticamente una bozza del programma post-fisioterapico dai dati inseriti e dalle regole validate dello studio. |
| Verifica | Fisioterapista | Controlla la proposta e le fonti, modifica il programma e approva la versione da inviare. |
| Consegna | Fisioterapista e paziente | Il fisioterapista seleziona l’invio. Alex apre il programma ricevuto e consulta gli esercizi. L’invito iniziale e l’invio del piano sono due eventi distinti. |
| Panoramica | Admin | Consulta solo dashboard aggregate. Indicatori proposti per la demo sono pazienti assegnati, valutazioni in attesa, bozze da verificare e programmi inviati. |

## Tre ruoli di studio cumulabili

I ruoli sono attribuiti per studio. La segreteria gestisce anagrafiche, assegnazioni e accessi. Il fisioterapista gestisce la parte clinica dei pazienti assegnati. L’admin della demo dispone solo delle panoramiche. Verificare come separare questi permessi dalle funzioni amministrative già presenti.

Ripetere la demo con uno studio individuale. Una sola persona usa lo stesso account con i ruoli di segreteria, fisioterapista e admin, si assegna Alex, verifica il piano e consulta la dashboard. I permessi restano circoscritti allo studio. Il paziente accede con il proprio account.

## Dai documenti tecnici alla bozza

1. **KB-01 · Inventario.** Partire dai documenti tecnici già prodotti dal collaboratore. Registrare titolo, versione, autore, sezione, ambito e lacune. Scegliere insieme un caso pilota. Il backlog propone la meniscectomia.
2. **KB-01 · Revisione.** Per ogni regola riportare dati richiesti, condizioni, proposta, eccezioni e riferimento puntuale. Segnalare le ambiguità al fisioterapista. Tenere separate le regole proposte da quelle validate.
3. **PRO-01 · Generazione.** Collegare i campi della valutazione alle regole validate. Conservare nella bozza la versione delle fonti e il motivo di ogni scelta. Se mancano dati necessari o le fonti sono in conflitto, indicare cosa chiarire e sospendere la parte interessata.
4. **PRO-01 · Controllo.** Confrontare la bozza con il risultato atteso dal professionista su casi fittizi. Ogni modifica dopo l’approvazione richiede un nuovo controllo prima dell’invio. Il paziente vede soltanto la versione inviata.

## Come capire se la demo è riuscita

- **DEMO-01** · Provare assegnazione e accesso da telefono. Il secondo fisioterapista non vede la scheda di Alex e la segreteria non accede alla valutazione.
- **DEMO-02** · Provare un caso completo, uno incompleto e uno con regole discordanti. Verificare che nessuna bozza arrivi al paziente e che il piano ricevuto coincida con quello approvato.
- **DEMO-03** · Controllare le panoramiche prima e dopo l’invio. Un admin senza altri ruoli non può modificare schede o piani. Ripetere il percorso con i tre ruoli sullo stesso account.

Restano da concordare il documento pilota, i campi obbligatori, gli indicatori e il canale di notifica del piano. Usare dati fittizi. Per i dati reali resta aperto PIL-01.

[Roadmap](roadmap.md) · [Backlog](backlog.md)
