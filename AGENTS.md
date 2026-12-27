# Istruzioni repository

## Contesto MVP

- Siamo due sviluppatori, senza utenti esterni né dati di produzione. Proponi prima la soluzione più semplice per il test condiviso. Evita strutture duplicate e compatibilità storica senza un'esigenza concreta.
- Aurora e Bosco usano un solo schema applicativo. Per ogni modifica al database aggiungi una sola migrazione in `supabase/migrations`. Preserva i dati dei test salvo richiesta esplicita di azzeramento.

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

- Decisione del 27 dicembre 2026: Fu, su questo Codex, sviluppa l'intero ciclo valutazione/generazione/revisione/pubblicazione del piano e svolgimento degli esercizi/feedback/monitoraggio. Leggi la mappa di responsabilità in `docs/roadmap.md` e il flusso in `docs/sviluppo-condiviso.md`; coordina con Federico gli interventi su componenti, schema e servizi comuni.
- Preferire sviluppo e test locali, con Docker/Supabase quando necessari e soli dati fittizi. Non azzerare dati locali o cambiare servizi online per predisporre una prova senza la specifica autorizzazione pertinente.
- A ogni versione stabile ricorda esplicitamente a Fu di fare commit e push: indica modifiche pronte, controlli superati, pendenze e stato di sincronizzazione. Gestisci tu i comandi Git quando autorizzati; non aspettarti che Fu li esegua a mano. Non dedurre l'autorizzazione al deploy dalla stabilità o dal promemoria; verifica gli effetti automatici del push e rispetta le autorizzazioni già ricevute.

- Prima di ogni sviluppo leggi `docs/roadmap.md`, `docs/backlog.md` e la scheda pertinente in `docs/sprints/`. Confronta lo stato documentato con il codice e le modifiche locali.
- Durante lo sviluppo mantieni allineati roadmap, backlog e scheda dello sprint quando cambiano funzionalità, priorità, dipendenze o decisioni. Mantieni gli ID del backlog e collega i documenti interessati.
- Per ogni nuovo sprint crea `docs/sprints/sprint-N.md` con obiettivo, stato, funzionalità, criteri di accettazione, decisioni aperte e test. Aggiorna i collegamenti nel README.
- Prima di chiudere il lavoro registra le verifiche eseguite, l’ambiente e i limiti. Distingui proposta, implementazione, verifica e rilascio. Non indicare come completato un requisito ancora da verificare.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
