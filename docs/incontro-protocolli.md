# RE.HAB | Incontro sui protocolli

**60 minuti · Obiettivo** — Confermare la meniscectomia come primo percorso da integrare. Uscire con un caso simulato, una settimana di esempio e una revisione attesa.

[Appunti dal vocale del 17 dicembre](appunti-protocolli-2026-12-17.md)

**Prima dell’incontro** — Chiedigli di portare il progetto Codex o un’esportazione del protocollo, l’indice delle fonti e il caso già provato. Bastano i formati originali. Se il caso riguarda un altro intervento, costruite insieme un esempio di meniscectomia.

Data __________  Partecipanti ____________________  Protocollo e versione ____________________

## 0–10 min · Aprire il protocollo di meniscectomia

- A quali tipi di meniscectomia si applica questa versione? Quali casi restano esclusi?
- Quali passaggi elaborati con Codex devi ancora verificare? Segniamoli nel documento con fonte e responsabile.
- Apriamo il caso che hai già provato. Quali dati hai inserito e quali risultati confermeresti personalmente?

## 10–20 min · Provare insieme la [demo menisco](https://rehab-pi-one.vercel.app/demo/menisco)

La demo mostra una **sutura meniscale**. Usatela per provare i comandi e individuare i campi mancanti. Annotate a parte il caso di meniscectomia senza trasferire i valori clinici della sutura. Usate lo stesso browser e solo dati inventati.

1. Aprite **Quadro clinico**. Quali campi usi davvero per decidere? Cosa manca? Chi inserisce ogni dato, con quale unità e quando va aggiornato?
2. In **Info piano → Crea piano**, provate data e giorni di esercizio. Quale informazione, se assente, ti impedirebbe di preparare la bozza?
3. Salvate la bozza e passate a **Paziente**. Tornate al fisioterapista, confermate la verifica e pubblicate. Che cosa deve poter leggere il paziente?
4. In **Oggi**, simulate un esercizio saltato e uno difficile. Inviate e tornate a **Feedback**. Con questi dati sapresti cosa fare alla visita successiva?

Campi mancanti o inutili __________________________________________________

## 20–35 min · Ricostruire una settimana

- Da quale evento si contano i giorni? Se il paziente comincia in ritardo, da dove parte? Compiliamo sette giorni con sedute e riposi.
- Per ogni fase, quali sono obiettivo, durata indicativa, requisiti di ingresso e criteri di uscita? Quali vincoli prevalgono se le indicazioni del chirurgo divergono dal protocollo?
- Scegliamo un esercizio. Come descrivi dose, durata, recupero, frequenza, lato, carico e attrezzatura? Quando servono secondi o minuti al posto delle ripetizioni?
- Quale variante sceglieresti se manca un attrezzo? Cosa succede a una seduta saltata? Cosa può modificare il fisioterapista?

## 35–50 min · Verificare le decisioni

Dedicate gli ultimi cinque minuti ai questionari. Partite da esito, dolore, difficoltà, fatica e gonfiore già raccolti. Quale decisione cambierebbe con un questionario aggiuntivo? Qual è il minimo utile per la prima prova?

Chiedigli di cambiare **un solo dato** del caso iniziale e di mostrarti cosa cambia nel piano. Ripetete la prova con un dato mancante.

- Quali risposte raccogliere per esercizio, a fine seduta e il giorno seguente? Con quali scale e in quale momento?
- Quali condizioni devono verificarsi insieme? Per quanto tempo? Chi le misura? Cosa succede se due regole sono in conflitto?
- Quando confermi, modifichi, sospendi o chiudi il percorso? Cosa deve vedere il paziente mentre attende una valutazione? Chi riceve un avviso?
- Quali passaggi può proporre l’app? Quali richiedono una valutazione diretta? Manteniamo l’approvazione del fisioterapista prima di ogni pubblicazione.

| Caso inventato | Dato che cambia | Piano o azione attesa | Chi decide e cosa vede il paziente |
|---|---|---|---|
| Percorso ordinario | | | |
| Variante o restrizione | | | |
| Dato mancante o richiesta di revisione | | | |

## 50–60 min · Materiale da raccogliere

Chiedi gli originali nel formato che ha già. Se disponibili, preferisci testi modificabili e tabelle Excel o CSV. Per le prove usate esclusivamente casi inventati.

### Da farsi consegnare dal collega

- [ ] Protocollo di meniscectomia esportato da Codex, con versione, autore, data e punti da verificare.
- [ ] Bibliografia pertinente e riferimenti a fasi, progressione, adattamento e sospensione. Per i tre libri bastano titolo, edizione e pagine rilevanti.
- [ ] Caso simulato già provato con dati iniziali, risposta ottenuta e commenti del collega.

### Da costruire insieme

- [ ] Scheda iniziale minima con campi obbligatori, unità, valori ammessi e gestione dei dati mancanti.
- [ ] Prima settimana con esercizi, dosi, frequenza, attrezzatura, varianti e istruzioni per il paziente.
- [ ] Una revisione motivata e due varianti del caso con risultato atteso. Per ogni regola riportare fonte, eccezioni e stato di verifica clinica.
- [ ] Monitoraggio minimo con domande, tempi, destinatario e azione attesa.

### Da concordare prima di pubblicare i contenuti

- [ ] Video, immagini e testi associati agli esercizi, con autore e permessi di riutilizzo nell’app.
- [ ] Chi approva i contenuti, come si aggiornano le versioni e cosa succede ai piani già attivi.

**Prima di salutarvi** — Fissate una prova in cui il collega confronterà la bozza nell’app con la settimana preparata insieme.

## Piano di sviluppo proposto dopo l’incontro

1. **Separare i percorsi.** Rendere intestazione, scheda, fasi e avanzamento dipendenti dal percorso selezionato. Mantenere funzionante la demo della sutura.
2. **Preparare una bozza manuale.** Integrare il caso fittizio di meniscectomia con i soli contenuti verificati. Il fisioterapista controlla e pubblica ogni versione. Rimandare video e generazione automatica.
3. **Provare la revisione.** Riprodurre il feedback concordato e controllare che il paziente veda la nuova settimana solo dopo la pubblicazione.
4. **Verificare il risultato.** Il collega confronta i tre casi con gli esiti attesi. Aggiungere alla suite Playwright i controlli desktop e mobile per entrambi i percorsi, inclusa l’assenza di riferimenti alla sutura nel caso di meniscectomia.

| Impegno | Responsabile | Entro il |
|---|---|---|
| Consegnare i materiali mancanti | | |
| Preparare la prima bozza nell’app | | |
| Verificare i tre casi e annotare le differenze | | |
