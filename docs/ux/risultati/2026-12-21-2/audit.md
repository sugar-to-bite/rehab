# Verifica prima del rilascio · 21 dicembre 2026

Build locale basata su 6fdd1af2 con R1–R4 del [rapporto iniziale](../2026-12-21/audit.md). Nessun cambiamento di schema. Priorità successive R5–R9 escluse.

Playwright Chromium headless, Supabase locale, sessioni separate e dati di prova. 24/24 test superati in 2,1 minuti. Lint, TypeScript, build e test di isolamento SQL superati.

| Scenari | Ruolo | 1366×768 | 1920×1080 | 390×844 | 360×800 |
|---|---|---|---|---|---|
| UX-01 accesso e uscita | Entrambi | ✓ | ✓ | ✓ | ✓ |
| UX-02/03 ricerca, validazione, invito | F | ✓ | ✓ | ✓ | ✓ |
| UX-04 valutazione e attesa | F | ✓ | ✓ | ✓ | ✓ |
| UX-05/06 esercizio, piano, revisione | Entrambi | ✓ | ✓ | ✓ | ✓ |
| UX-07 stati e storico | Entrambi | ✓ | ✓ | ✓ | ✓ |
| UX-08 Oggi e istruzioni | P | ✓ | ✓ | ✓ | ✓ |
| UX-09 Esc e navigazione, tocco sui due mobili | Entrambi | ✓ | ✓ | ✓ | ✓ |

✓ = superato nel campione automatizzato. UX-09 parziale, senza ripetere l’intero ciclo Tab o prove con lettore di schermo. Registrazione via posta locale a 1366, account attivo negli altri formati.

| ID | Esito e prova | Limite |
|---|---|---|
| R1 | Nome presente, codice scheda e versione associati alla casella di verifica in creazione, revisione e copia. Dialogo senza overflow orizzontale. | Non simulati due omonimi reali. Il codice breve identifica visivamente la scheda, le operazioni usano ancora l’ID completo. |
| R2 | Copia diretta su settimana vuota. Annullando resta il giorno diverso. Confermando viene sostituito e la verifica clinica si azzera. | Conferma nativa del browser. |
| R3 | Esercizio visibile nel primo schermo, dose corretta, seconda settimana aperta, collegamento alle istruzioni e nessun overflow orizzontale. Sospensione e ripresa verificate. | Riposo, futuro, fine, cambio anno e collegamenti distinti per più piani verificati separatamente sul componente renderizzato. La data viene calcolata all’apertura in ora italiana. |
| R4 | Contrasti calcolati sui colori CSS del badge neutro e ambra rispettivamente 5,11:1 e 5,72:1. Entrambi superano 4,5:1. | Verifica puntuale, nessuna certificazione WCAG. |
