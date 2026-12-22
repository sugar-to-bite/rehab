# RE.HAB

[Roadmap](docs/roadmap.md) · [Backlog](docs/backlog.md) · [Schede degli sprint](docs/sprints/) · [Documentazione UX](docs/ux/README.md)

Repository condiviso ufficiale per lo sviluppo dell'MVP RE.HAB.

La home apre l'area riservata. Per i test usa soltanto dati fittizi.

L’[area riservata dello Sprint 1](docs/sprints/sprint-1.md) supporta autenticazione, più studi e assegnazioni tra professionisti e pazienti. Per provarla con account fittizi segui la guida locale.

Lo [Sprint 2](docs/sprints/sprint-2.md) aggiunge la dashboard del fisioterapista, la gestione dei pazienti e gli inviti tramite link e QR. La guida descrive anche come confermare la registrazione nella posta di prova locale.

Lo [Sprint 3](docs/sprints/sprint-3.md) introduce scheda clinica, libreria personale e piani manuali con calendario, pubblicazione e storico nell’area riservata.

Lo [Sprint 4](docs/sprints/sprint-4.md) è pianificato e riguarda esecuzione delle sedute, feedback e monitoraggio.

## Avvio locale

```bash
npm install
npm run dev
```

Apri `http://localhost:3000`.

## Verifiche

Consulta la [documentazione UX](docs/ux/README.md) per le regole di interfaccia, il prompt di audit, i test di usabilità e i risultati.

```bash
npm run lint
npm run typecheck
npm run build
```

### Test con Playwright

Dopo `npm ci`, installa Chromium una volta e ripeti l'installazione quando aggiorni Playwright.

```bash
npx playwright install --only-shell chromium
npm test
```

Il comando compila la versione di produzione e avvia un server temporaneo su
`127.0.0.1:3217`. Lascia libera questa porta. I test usano dati fittizi in contesti
isolati su Chromium desktop e mobile emulato, senza aprire finestre o contattare Vercel.
Per limitare una prova al desktop usa `npm test -- --project=desktop`.

GitHub Actions esegue la suite su push e pull request. Puoi anche avviarla da
**Actions → RE.HAB Playwright → Run workflow**. Il report mostra un punto per test
superato. Solo in caso di errore trovi screenshot e contesto in `test-results/`
o nell'artefatto GitHub `errori-playwright`, conservato per cinque giorni.
Video, tracce e tentativi automatici sono disattivati.

Il prototipo è stato ritirato. Vedi gli [appunti per funzionalità e test futuri](docs/demo-mvp-menisco.md).
