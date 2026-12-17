# Istruzioni per Codex nella knowledge base

Si applicano a tutto il sottoalbero `knowledge-base/`, insieme alle istruzioni della repository. Leggi il [README](README.md) e l’indice del percorso interessato.

## Raccolta clinica

- Durante l’esportazione modifica soltanto file Markdown in `raw/<percorso>/`. Conserva gli originali nel progetto di provenienza. Lascia invariati codice, configurazioni, test e segnaposto Git.
- Recupera solo il materiale accessibile. Conserva tabelle, unità, dosi, soglie, eccezioni, date e riferimenti. Mantieni separate le versioni significative e identifica quella corrente solo se nota.
- Distingui la provenienza dalla validazione. Registra un’approvazione solo quando il professionista l’ha confermata esplicitamente, precisando a quale versione si riferisce. Non estenderla a revisioni successive.
- Non colmare lacune con contenuti generati. Registra dubbi, fonti discordanti e materiali irrecuperabili in `punti-aperti.md`. Aggiorna il README del percorso con link relativi e descrizioni.
- Usa esclusivamente casi simulati. Escludi dati personali di pazienti, segreti, conversazioni private e materiali senza permesso di redistribuzione. Per libri e articoli usa riferimenti puntuali e sintesi originali condivisibili.

## Normalizzazione e sviluppo

- Per la normalizzazione lavora in `normalized/<percorso>/` e per le definizioni condivise in `schemas/`. Mantieni inalterati i documenti di origine.
- Per ogni elaborazione indica il file di origine, la sezione e la versione o il commit di riferimento. Conserva incertezze e stato di validazione. Segnala al collega le incongruenze.
- La pubblicazione su GitHub e i test software non autorizzano l’uso clinico. Le decisioni cliniche e l’approvazione dei piani restano al professionista.

## Consegna

Usa un ramo dedicato a partire da `main` aggiornato. Controlla i link e il diff prima del commit. Limita la pull request ai file pertinenti. Per la consegna clinica fermati alla pull request e comunica il link al team.
