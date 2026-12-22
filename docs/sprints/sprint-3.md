# Sprint 3 · Piani manuali

**Completato · S3** · [Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint successivo](sprint-4.md)

## Criteri di accettazione

Verificare che bozze e note private rimangano riservate. Pubblicare una revisione, sospendere e riprendere il piano, poi controllare lo storico e l’isolamento tra colleghi. La vista Oggi e le protezioni aggiuntive sono descritte nella [verifica UX P1](../ux/risultati/2026-12-21-2/audit.md).

Usare dati fittizi. La demo pubblica è stata ritirata. L’area riservata usa Supabase e non importa dati o logiche cliniche dalla demo.

## Prova locale

Con lo stack e gli account locali degli [sprint precedenti](sprint-2.md) applicare le migrazioni con `npx supabase migration up --local` e avviare `npm run dev`.

1. Come fisioterapista apri lo studio, poi **Apri scheda**. Registra una valutazione privata. Le valutazioni sono cronologiche e non modificabili.
2. In **Esercizi** crea un esercizio. La libreria appartiene al singolo fisioterapista nello studio selezionato.
3. In **Piano** crea un piano manuale. Imposta obiettivo, fase, data iniziale, durata, dosi e giorni di esecuzione. Il calendario raggruppa gli esercizi dello stesso giorno in una seduta. Sono consentite da 1 a 12 settimane e fino a 40 esercizi.
4. Salva la bozza. Solo dopo il collegamento al paziente puoi confermare la verifica e pubblicare.
5. In un altro browser accedi come paziente e apri lo studio. Ricarica dopo una modifica. Si vede solo l’ultima versione pubblicata di ogni piano attivo. Le istruzioni restano quelle salvate anche se cambia la libreria.
6. Modifica e salva una revisione. Il paziente continua a vedere la versione precedente fino alla pubblicazione. Una modifica concorrente richiede di ricaricare la scheda.
7. Sospendi, riprendi e chiudi il piano. La sospensione nasconde il contenuto, la chiusura lo rimuove dall’area paziente. Archiviare la scheda mantiene il collegamento e la visibilità del piano pubblicato.
8. In **Storico** consulta versioni e operazioni. Puoi duplicare una versione se non ci sono bozze aperte o piani sospesi. La copia parte dalla data odierna e richiede nuova approvazione.

Un solo piano aperto o sospeso per scheda. Due fisioterapisti con lo stesso paziente lavorano su schede distinte. Ogni salvataggio sostituisce la bozza corrente, mentre le versioni pubblicate rimangono nello storico. Lo storico è legato alla scheda e viene eliminato con essa.

## Verifiche

- `npm run test:access` verifica i permessi SQL anche con un paziente condiviso, le revisioni concorrenti e le autorizzazioni di pubblicazione.
- `npm test` include il percorso Playwright desktop e mobile con due fisioterapisti e due pazienti temporanei. Richiede Supabase locale e la configurazione degli account di test. Non usare dati reali.
- La registrazione delle sedute, il feedback e le regole automatiche dei protocolli restano fuori da questo sprint.

## Verifica UX P2 e P3 · 22 dicembre 2026

[UX-R5–R9](../backlog.md) implementati e pubblicati su Vercel in `766d395a`. [Prove locali e limiti](../ux/risultati/2026-12-22/audit.md).
