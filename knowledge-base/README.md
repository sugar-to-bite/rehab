# RE.HAB · Knowledge base clinica

**Per iniziare** apri l’[indice della meniscectomia](raw/meniscectomia/README.md) e leggi le [istruzioni per Codex](AGENTS.md). La struttura è pronta per il primo caricamento. La presenza di un documento su GitHub non equivale ad approvazione clinica.

| Cartella | Contenuto | Responsabile |
| --- | --- | --- |
| [raw](raw/) | Documenti elaborati dal collega ed esportati in Markdown, fonti e dubbi | Collaboratore clinico |
| [normalized](normalized/) | Elaborazioni con collegamenti ai documenti di origine | Team di sviluppo |
| [schemas](schemas/) | Definizioni dei campi, relazioni e regole di verifica dei dati | Team di sviluppo |

## Primo caricamento

1. Parti dall’ultima versione di `main` e crea il ramo `codex/knowledge-base-meniscectomia`.
2. Lavora in `knowledge-base/raw/meniscectomia/`. Converti i materiali disponibili in Markdown UTF-8. Aggiorna l’indice e i punti aperti.
3. Controlla contenuti, riservatezza, diritti di condivisione e link. Esamina il diff e includi nel commit soltanto i documenti pertinenti.
4. Invia il ramo su GitHub e apri una pull request verso `main`. Indica cosa hai recuperato, cosa manca e quali decisioni richiedono il professionista. Condividi il link con il team per la revisione.

Per un altro intervento crea una cartella dedicata sotto `raw/` con il proprio indice. Mantieni separati i percorsi di sutura e meniscectomia.

## Aggiornamenti

Il collega aggiorna le fonti tramite nuove pull request. Il team di sviluppo verifica quali elaborazioni dipendono dai documenti cambiati e aggiorna separatamente dati e schemi. L’app non importa automaticamente i file di questa cartella.
