# Lavoro locale e consegna delle versioni

Decisione di Fu del 27 dicembre 2026. Le responsabilità sono definite nella [roadmap](roadmap.md#responsabilità-di-sviluppo--decisione-del-27-dicembre-2026); questa guida spiega come lavorare e consegnare senza richiedere a Fu dimestichezza con GitHub.

## Durante lo sviluppo

1. Codex legge istruzioni, roadmap, backlog e scheda pertinente, controlla stato Git e remoto. Lavora su `main`, preserva le modifiche locali e integra il lavoro del collega prima di intervenire sugli stessi file.
2. Usa la copia app corrente e l'ambiente locale con Docker/Supabase quando serve il database. Per Aurora/Bosco segue la [guida dello schema MVP](../scripts/clinics/README.md), verificando URL, porte e istanza effettivamente attivi. Non ricrea ambienti storici o duplica lo schema per comodità.
3. Usa dati fittizi, posta di prova locale e fixture riconoscibili. Conserva i dati delle prove: un reset richiede autorizzazione esplicita e un modo concordato per ripristinarli. Non usa la demo online come destinazione predefinita delle scritture di test.
4. Procede per modifiche circoscritte e verificabili. Per il motore parte da tabelle decisionali e risultati attesi; collega regole e versioni alle fonti. Le scelte cliniche dubbie restano aperte fino alla decisione di Fu, nel registro canonico della biblioteca.
5. Se cambia formati del piano, schema, permessi, eventi email o componenti condivisi, documenta il contratto interessato e coordina il lavoro con Federico prima di sovrapporre gli interventi. Una migrazione per ogni modifica coerente, nella sede già prevista dal progetto.

## Quando una versione è stabile

Una versione è stabile nel perimetro dichiarato quando il comportamento concordato è implementato, i controlli pertinenti passano e non rimangono blocchi che rendono inutilizzabile quel comportamento. Non serve aver concluso l'intera applicazione. Una bozza clinica può essere condivisa come bozza dichiarata; l'attivazione di nuove regole richiede il check clinico previsto.

- Eseguire lint, TypeScript e build per le modifiche applicative; aggiungere test mirati al comportamento modificato, SQL/permessi quando coinvolti e browser sui flussi interessati. Per sole modifiche documentali bastano controllo del diff, riferimenti e collegamenti. Indicare gli ambienti non disponibili e i test non eseguiti.
- Per generatore e seduta verificare input mancanti o discordanti, risultati ripetibili, versioni dei piani, salvataggio e ripresa, invii duplicati e isolamento dei ruoli. Completare anche le prove su telefono reale pertinenti prima di dichiarare verificato il comportamento sul dispositivo.
- Aggiornare roadmap/backlog/scheda pertinente e annotare cosa è implementato, verificato e ancora aperto. Registrare versione del codice, ambiente ed esito del caso di prova; distinguere stabilità tecnica e validazione clinica.

## Promemoria e sincronizzazione

A ogni traguardo stabile Codex ricorda a Fu: «Questo blocco è pronto per commit e push», accompagnando il promemoria con una breve descrizione, i controlli e le eventuali condizioni residue. Se il push è già autorizzato nel perimetro corrente, lo esegue senza una nuova conferma generica; se manca un'autorizzazione necessaria, prepara prima il risultato revisionabile e chiede solo quella. Il promemoria avviene durante il lavoro, senza automazioni periodiche.

Codex seleziona i soli file pertinenti, verifica il diff e le esclusioni, crea commit con uno scopo chiaro e ricontrolla il remoto prima del push. Se il remoto è avanzato integra il lavoro condiviso e ripete le verifiche interessate; non forza il push. Conclude indicando commit, esito del push e pendenze. Non includere account, segreti, cache, PDF o estrazioni integrali della biblioteca.

Commit e push sincronizzano il lavoro; il rilascio resta responsabilità del collega. Prima di un push va chiarito se l'integrazione Vercel pubblicherà automaticamente, rispettando le decisioni correnti. Una versione stabile non autorizza da sola modifiche a servizi, migrazioni online o deploy.

## Coordinamento consigliato

- All'inizio di un blocco dichiarare risultato atteso, ID del backlog e file/contratti condivisi coinvolti; alla fine lasciare una consegna breve leggibile dall'altro sviluppatore.
- Concordare un caso fittizio comune da seguire dalla valutazione al feedback. Conservare anche casi limite e risultati attesi del motore, senza trasformare esempi in regole cliniche approvate.
- Fare commit piccoli quando il blocco è verificato e sincronizzare regolarmente le versioni stabili, evitando lunghi sviluppi presenti soltanto su un computer.
- Tenere separati dati/configurazioni locali e online e indicare sempre in quale ambiente si sta provando. Le prove locali non attestano un rilascio riuscito.
