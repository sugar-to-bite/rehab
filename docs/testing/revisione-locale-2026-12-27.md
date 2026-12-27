# Verifica e integrazione locale · 27 dicembre 2026

Su richiesta di Fulvio, controllo GitHub e del lavoro locale prima di commit e push su `main`. Nessuna PR, come chiarito dall'utente.

## Sincronizzazione e modifiche

Acquisiti con pull fast-forward i sei commit da `f6f3a98` a `c603e79`. Il lavoro locale è stato conservato nello stash `Verifica 27 dicembre: prototipo e test locali prima del pull`, poi riapplicato. Lo stash resta una copia di sicurezza, non un lavoro aggiuntivo da riapplicare.

Risolti i conflitti in Workspace, roadmap e Sprint 8 conservando le funzionalità e gli stati del collega e le note locali su PRO-01. Il prototipo rispetta la sola lettura amministrativa, conserva la navigazione dello storico e usa il provider di navigazione anche nell'anteprima autonoma. Corretto il test di isolamento della sessione: il nuovo contesto browser riceve un URL assoluto.

Nessun file versionato risulta eliminato in locale. Sono conservate le rimozioni interne richieste da Fulvio: campo del riferimento della fonte dell'intervento e righe dei riferimenti di progetto nell'interfaccia. Le fonti delle protezioni e i riferimenti del modello restano presenti. Nessun PDF, estrazione integrale, account locale, credenziale o cache incluso. Nessuna modifica alle KU canoniche o approvazione clinica.

## Verifiche sulla versione integrata

Windows, PowerShell, Node 24.18.1, npm 11.16.0 e Edge headless:

- `test:assessment`: 9 test superati.
- `test:access` e `test:mail`: superati.
- Lint, TypeScript e build di produzione: superati.
- Suite UI dell'anteprima: 15 test superati a 1366, 390 e 360 px, incluso salvataggio incompleto, ripresa, isolamento, focus, annullamento e assenza di overflow orizzontale.

La suite UI è stata eseguita su una copia temporanea dei sorgenti integrati, senza segreti, con le dipendenze già installate e Webpack per gestire il collegamento locale a node_modules. La build nella repository usa il Turbopack configurato dal progetto. Nessuna modifica al bundler dell'app.

I due scenari autenticati sul vecchio stack locale 56321 erano passati sulla base precedente. Il tentativo successivo al pull si è fermato prima dell'accesso: Docker Desktop, Supabase 56321 e il server 3000 non risultavano più attivi. Nessun reset, riavvio di servizi o modifica agli account eseguito. Questo tentativo non verifica i nuovi flussi Aurora/Bosco; per ripeterli occorre predisporre l'ambiente pertinente, distinto dalla vecchia fixture. Le prove precedenti non attestano l'accesso clinico sulla nuova demo.

## Pubblicazione

Il push è autorizzato dall'utente, ma resta il precedente vincolo sul deploy affidato al collega. Sul commit già remoto `f6f3a98` è presente uno stato Vercel riuscito. Non è stata verificata una configurazione che impedisca il deploy automatico. Commit locale preparabile; prima del push chiarire l'effetto Vercel. Nessuna configurazione di servizi o pubblicazione avviata durante questa revisione.
