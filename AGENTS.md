# Istruzioni repository

- Sii conciso e non mostrare ragionamenti passo-passo.
- Prima di ogni sviluppo o revisione UI/UX, leggi e applica `docs/ux/ui-ux-guidelines.md`.
- Aggiorna `docs/ux/ui-ux-guidelines.md` quando viene concordata una nuova regola generale di interfaccia o di esperienza utente.
- Per l’audit UX completo segui `docs/ux/prompt-audit.md`. L’indice di regole, test e risultati è in `docs/ux/README.md`.

## Lavoro condiviso su main

- Fino almeno alla [prossima demo](docs/visione-demo.md), e finché il team non cambia indicazione, tutti i collaboratori, inclusi Federico, Fulvio e i rispettivi Codex, lavorano direttamente su `main`. Usa `main` anche nelle guide e nei comandi suggeriti.
- Prima di iniziare verifica `git status -sb` e `git fetch origin`. Segnala subito eventuali nuovi branch remoti rilevati. Con copia pulita passa a `main` e aggiorna con `git pull --ff-only origin main`. Preserva sempre il lavoro locale.
- Non creare branch senza aver prima avvisato chi richiede il lavoro e concordato un’eccezione. Quando un nuovo branch viene creato, comunicane nome e motivo.
- Seleziona solo i file pertinenti, verifica le modifiche e pubblica su `main` quando autorizzato. Se il remoto è avanzato, confronta e integra il lavoro dei colleghi prima di riprovare. Non forzare il push.

## Continuità del progetto

- Prima di ogni sviluppo leggi `docs/roadmap.md`, `docs/backlog.md` e la scheda pertinente in `docs/sprints/`. Confronta lo stato documentato con il codice e le modifiche locali.
- Durante lo sviluppo mantieni allineati roadmap, backlog e scheda dello sprint quando cambiano funzionalità, priorità, dipendenze o decisioni. Mantieni gli ID del backlog e collega i documenti interessati.
- Per ogni nuovo sprint crea `docs/sprints/sprint-N.md` con obiettivo, stato, funzionalità, criteri di accettazione, decisioni aperte e test. Aggiorna i collegamenti nel README.
- Prima di chiudere il lavoro registra le verifiche eseguite, l’ambiente e i limiti. Distingui proposta, implementazione, verifica e rilascio. Non indicare come completato un requisito ancora da verificare.
