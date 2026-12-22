# Audit UX/UI completo di RE.HAB

Esegui ora l’audit dell’applicazione RE.HAB per fisioterapista e paziente, su desktop e mobile. Prepara una proposta di interventi ordinata per priorità prima dello Sprint 4.

**Limita il lavoro alla verifica e alla documentazione.** Non modificare codice applicativo, configurazioni, schema del database, dati esistenti o deployment. Non pubblicare modifiche. Attendi la mia approvazione prima di implementare interventi.

## Contesto e preparazione

- Repository `sugar-to-bite/rehab`. Applicazione online [RE.HAB](https://rehab-pi-one.vercel.app). Stack Next.js, React, TypeScript, Supabase e Vercel.
- Leggi `AGENTS.md`, le [linee guida UX](ui-ux-guidelines.md), i documenti degli sprint [1](../sprints/sprint-1.md), [2](../sprints/sprint-2.md), [3](../sprints/sprint-3.md) e [4](../sprints/sprint-4.md), gli [appunti sulla demo ritirata](../demo-mvp-menisco.md), gli [scenari di test](test/README.md) e gli eventuali [rapporti precedenti](risultati/README.md).
- Verifica la versione effettivamente disponibile. Al momento della richiesta gli Sprint 1–3 sono pubblicati. Sedute e feedback sono previsti nello Sprint 4. Le logiche dei protocolli clinici arriveranno successivamente. Distingui le funzioni pianificate dai difetti delle funzioni disponibili.
- Per l’accesso online usa gli account tecnici nel file locale privato `REHAB-Lab.txt`. Cercalo sotto la cartella utente `.codex/visualizations/`, anche nelle sottocartelle. Non riportare credenziali, indirizzi personali, link di invito, QR o token in chat, log, immagini o repository.
- Esamina online i percorsi in sola lettura. Per le prove che richiedono scritture usa l’ambiente locale isolato con dati fittizi temporanei. Rimuovi solo i dati creati per la prova. Se un percorso è bloccato, documentalo e continua con gli altri.

## Obiettivo e riferimenti

Valuta se un fisioterapista riesce a lavorare con poche azioni in un’interfaccia compatta e professionale e se un paziente riesce a capire dal telefono cosa fare oggi, con istruzioni semplici e rassicuranti.

Consulta criticamente le [10 euristiche Nielsen Norman Group](https://www.nngroup.com/articles/ten-usability-heuristics/), [IBM Carbon](https://carbondesignsystem.com/), [GOV.UK Design System](https://design-system.service.gov.uk/), [Material Design 3](https://m3.material.io/), [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) e [WCAG 2.2 livello AA](https://www.w3.org/TR/WCAG22/). Considera Physitrack, PhysiApp e MedBridge come riferimenti funzionali di settore per i flussi documentati pubblicamente. Collega ogni raccomandazione alla fonte pertinente. Distingui requisiti di accessibilità, convenzioni e scelte di prodotto.

## Metodo

1. Usa Playwright headless per navigare realmente nei due ruoli in sessioni separate. Prova desktop 1366×768 e 1920×1080, mobile 390×844 e 360×800, con mouse, tastiera e tocco emulato.
2. Esegui gli scenari UX-01–UX-09. Copri anche dashboard, stati vuoti, errori, libreria, revisione, duplicazione, storico e calendario. Verifica gli altri percorsi disponibili emersi durante la ricognizione.
3. Esamina screenshot mirati per valutare composizione, leggibilità, contrasto, sovrapposizioni e azioni fuori schermo. Mantieni bassi i consumi di token. Evita output ripetitivi e conserva solo evidenze utili e prive di dati riservati.
4. Valuta architettura delle informazioni, navigazione, gerarchia visiva, tipografia, colori, icone, spaziature, componenti, linguaggio e coerenza tra schermate. Conta i passaggi nei flussi principali e individua quelli eliminabili.
5. Controlla moduli, validazione, recupero dagli errori, dialoghi, focus, contrasto, ergonomia mobile e tempi percepiti. Distingui passaggio del mouse, pressione, selezione e disabilitazione. I link mantengono l’etichetta durante la navigazione. Le operazioni che richiedono attesa mostrano lo stato e impediscono doppi invii.
6. Valuta i rischi operativi, tra cui selezione del paziente errato, perdita di modifiche, esposizione delle note private e confusione fra bozza, approvazione e pubblicazione. Verifica come l’interfaccia potrà accogliere nuovi protocolli, sedute e feedback.

## Consegna

Crea il rapporto in `docs/ux/risultati/AAAA-MM-GG/audit.md` seguendo il [modello e le regole di archivio](risultati/README.md). Aggiorna l’indice dei risultati. Lascia invariate le regole UX finché le proposte non saranno approvate.

Per ogni rilievo indica ruolo, schermata, dispositivo, passaggi per riprodurlo, problema osservato, evidenza, soluzione proposta, beneficio, impegno stimato (S/M/L), riferimento e criterio di accettazione verificabile. Separa le osservazioni dalle ipotesi e non presentare una verifica parziale come certificazione di conformità.

| Priorità | Criterio |
|---|---|
| P0 | Blocco di un flusso essenziale o rischio operativo grave |
| P1 | Problema ad alto impatto da affrontare subito |
| P2 | Miglioramento importante di usabilità |
| P3 | Rifinitura estetica o ottimizzazione secondaria |

Ordina le proposte per priorità e, a parità di priorità, per beneficio rispetto all’impegno. Evidenzia i punti di forza da preservare. Proponi uno Sprint UX diviso in blocchi approvabili separatamente, con dipendenze e test di accettazione.

In chat restituisci una sintesi esecutiva, il link al rapporto e una tabella ordinata delle modifiche suggerite. Evidenzia i tre interventi che consiglieresti per primi e spiega brevemente perché.
