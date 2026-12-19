# RE.HAB

Repository condiviso ufficiale per lo sviluppo dell'MVP RE.HAB.

### Accesso a RE.HAB Lab

[Scarica il PDF cifrato per Fisio 2 e Paziente 2](https://github.com/sugar-to-bite/rehab/raw/refs/heads/main/docs/accessi-lab.pdf) e aprilo con la chiave ricevuta in privato. [Accedi all’area riservata](https://rehab-pi-one.vercel.app/area/accesso) e seleziona **RE.HAB Lab**. Usa solo dati fittizi.

La prima versione contiene una demo navigabile del percorso post-operatorio del menisco. I dati, il piano e i feedback sono fittizi e vengono salvati esclusivamente nel `localStorage` del browser.

L’[area riservata dello Sprint 1](docs/sprint-1.md) è separata dalla demo. Supporta autenticazione, più studi e assegnazioni tra professionisti e pazienti. Per provarla con account fittizi segui la guida locale.

Lo [Sprint 2](docs/sprint-2.md) aggiunge la dashboard del fisioterapista, la gestione dei pazienti e gli inviti tramite link e QR. La guida descrive anche come confermare la registrazione nella posta di prova locale.

## Avvio locale

```bash
npm install
npm run dev
```

Apri `http://localhost:3000` oppure vai direttamente a `/demo/menisco`.

## Verifiche

```bash
npm run lint
npm run typecheck
npm run build
```

### Test della demo con Playwright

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
**Actions → Demo menisco → Run workflow**. Il report mostra un punto per test
superato. Solo in caso di errore trovi screenshot e contesto in `test-results/`
o nell'artefatto GitHub `errori-demo`, conservato per cinque giorni.
Video, tracce e tentativi automatici sono disattivati.

## Perimetro

La demo copre il passaggio fra vista fisioterapista e vista paziente: quadro clinico, piano dimostrativo, pubblicazione, calendario, sessione, feedback e consultazione dello storico. Non include ancora autenticazione, backend o dati clinici reali.

Vedi [docs/demo-mvp-menisco.md](docs/demo-mvp-menisco.md) per lo scenario dimostrativo e i criteri di verifica.
