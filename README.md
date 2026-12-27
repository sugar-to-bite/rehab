# RE.HAB

[Visione](docs/product-vision.md) · [Requisiti](docs/requirements.md) · [Questioni aperte](docs/open-questions.md) · [Roadmap](docs/roadmap.md) · [Backlog](docs/backlog.md) · [Schede degli sprint](docs/sprints/) · [Documentazione UX](docs/ux/README.md)

[Sprint 8 · Fondamenta](docs/sprints/sprint-8.md) · [Sprint 9 · Demo commerciale](docs/sprints/sprint-9.md) · [Confronto grafico S9-01 da aprire in locale](docs/ux/s9-01/index.html)

Repository condiviso ufficiale per lo sviluppo dell'MVP RE.HAB.

[Responsabilità e piano di lavoro aggiornati](docs/roadmap.md) · [Sviluppo locale, versioni stabili e sincronizzazione GitHub](docs/sviluppo-condiviso.md). Fu segue su questo Codex il ciclo di generazione del programma e svolgimento degli esercizi del paziente.

**Lavoriamo tutti su `main`** almeno fino alla [prossima demo](docs/visione-demo.md). Prima di iniziare, leggi [AGENTS.md](AGENTS.md) e aggiorna la copia locale. Avvisa il team prima di aprire un nuovo branch e concorda l’eventuale eccezione.

La home apre l'area riservata. Per i test usa soltanto dati fittizi.

L’[area riservata dello Sprint 1](docs/sprints/sprint-1.md) supporta autenticazione, più studi e assegnazioni tra professionisti e pazienti. Per provarla con account fittizi segui la guida locale.

Lo [Sprint 2](docs/sprints/sprint-2.md) aggiunge la dashboard del fisioterapista, la gestione dei pazienti e gli inviti tramite link e QR. La guida descrive anche come confermare la registrazione nella posta di prova locale.

Lo [Sprint 3](docs/sprints/sprint-3.md) introduce scheda clinica, libreria personale e piani manuali con calendario, pubblicazione e storico nell’area riservata.

Lo [Sprint 4](docs/sprints/sprint-4.md) è chiuso tecnicamente. Sedute, feedback e monitoraggio sono verificati in locale. Le prove manuali restano nel [backlog](docs/backlog.md).

Lo [Sprint 5](docs/sprints/sprint-5.md) è chiuso tecnicamente, con le verifiche manuali nel backlog. Introduce modelli personali per studio. Apri **Modelli personali** oppure scegli **Modelli** nella scheda paziente. Da **Piano** puoi salvare un piano pubblicato come modello o creare una bozza da un modello. La pubblicazione richiede la verifica del fisioterapista.

Lo [Sprint 6](docs/sprints/sprint-6.md) è chiuso tecnicamente, con UX-14 e MAIL-01 nel backlog. Introduce recupero password, amministrazione dello studio e gestione degli accessi. Consulta la [guida operativa locale](docs/accessi.md).

Lo [Sprint 7](docs/sprints/sprint-7.md) introduce i codici email e predispone Resend. Chiusura tecnica con verifiche manuali nel [backlog](docs/backlog.md). Vedi la [configurazione di prova](docs/accessi.md).

Lo [Sprint 8](docs/sprints/sprint-8.md) è pianificato e copre le fondamenta del nuovo modello per cliniche. La prova completa con dati fittizi passa alla quinta fase. Gli sprint precedenti descrivono il perimetro storico.

## Avvio locale

```bash
npm install
npm run dev
```

Apri `http://localhost:3000`.

## Verifiche

Per la nuova scheda di prova: **Pazienti → scheda assegnata al fisioterapista → Valutazioni → Apri valutazione meniscale**. La [guida al prototipo](docs/ux/prototipo-valutazione-menisco.md) descrive anche l’anteprima locale con dati fittizi, senza database. Il vecchio prototipo `/demo` resta ritirato.

Consulta la [documentazione UX](docs/ux/README.md) per le regole di interfaccia, il prompt di audit, i test di usabilità e i risultati.

```bash
npm run lint
npm run typecheck
npm run test:mail
npm run build
```

### Test con Playwright

Dopo `npm ci`, installa Chromium una volta e ripeti l'installazione quando aggiorni Playwright.

```bash
npx playwright install --only-shell chromium
npm test
```

Il comando compila la versione di produzione e avvia un server temporaneo su
`localhost:3000`. Lascia libera questa porta. I test usano dati fittizi in contesti
isolati su Chromium desktop e mobile emulato, senza aprire finestre o contattare Vercel.
Per limitare una prova al desktop usa `npm test -- --project=desktop`.

GitHub Actions esegue la suite su push e pull request. Puoi anche avviarla da
**Actions → RE.HAB Playwright → Run workflow**. Il report mostra un punto per test
superato. Solo in caso di errore trovi screenshot e contesto in `test-results/`
o nell'artefatto GitHub `errori-playwright`, conservato per cinque giorni.
Video, tracce e tentativi automatici sono disattivati.

Il prototipo è stato ritirato. Vedi gli [appunti per funzionalità e test futuri](docs/demo-mvp-menisco.md).
