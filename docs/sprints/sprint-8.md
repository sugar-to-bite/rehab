# Sprint 8 · Fondamenta per le cliniche

**Pianificato · Perimetro confermato · Sviluppo da avviare.**

[Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Permessi](../requirements.md) · [Questioni aperte](../open-questions.md)

## Obiettivo

Dimostrare in locale che una clinica può attivare il personale, registrare e invitare un paziente e trasferirne la presa in carico preservando account, storico e piano. Le risposte cliniche di Fu possono procedere in parallelo.

## Cinque decisioni confermate

1. **Identità** · Ogni account appartiene a una sola clinica. La stessa email può identificare account distinti in cliniche diverse. Si accede dall'URL dedicato alla clinica.
2. **Ruoli** · Nella stessa clinica si cumulano i permessi dei soli ruoli esplicitamente attribuiti. Per ogni azione valgono i limiti del ruolo che la autorizza.
3. **Attesa di assegnazione** · La segreteria può salvare un'anagrafica senza assegnatario. Alla presa in carico il paziente ha un solo fisioterapista.
4. **Sospensione** · Il fisioterapista sospeso perde l'accesso. La segreteria individua e riassegna i suoi pazienti senza trasferimenti automatici.
5. **Dati** · Ripartenza pulita solo in locale. Conservare integralmente dati e configurazioni online, inclusa la Preview. Nessuna migrazione o cancellazione online prevista.

## Interventi e criteri di accettazione

| ID | Priorità | Backlog | Prova attesa |
|---|---|---|---|
| S8-01 | P0 | ORG-01 | Creare due cliniche monosede con account iniziali. Verificare che anagrafiche, assegnazioni e percorsi appartengano alla clinica corretta. |
| S8-02 | P0 | ORG-01 | Usare la stessa email in due cliniche. Verificare accesso, invito e recupero separati. Cambiare URL non concede accesso all'altra clinica. |
| S8-03 | P0 | ORG-02 | Provare i singoli ruoli e il cumulo admin e fisioterapista. Il solo admin consulta tutte le schede senza modificarle. Il doppio ruolo modifica solo quelle assegnate. |
| S8-04 | P0 | ORG-02 | L'admin invita due fisioterapisti e la segreteria, sospende e riattiva il personale senza perdere lo storico. Verificare il blocco anche a sessione aperta. |
| S8-05 | P0 | ORG-02, DEMO-01 | La segreteria gestisce pazienti, inviti e assegnazioni. Senza altri ruoli non accede ai contenuti clinici né gestisce il personale. |
| S8-06 | P0 | DEMO-01 | Creare, cercare e modificare un'anagrafica della clinica, anche in attesa di assegnazione. Nessun fisioterapista la vede per il solo ruolo clinico finché non è assegnata. |
| S8-07 | P0 | PAT-01 | Segnalare le nuove assegnazioni. Provare cambio diretto e riassegnazione dopo sospensione. Revocare subito al precedente fisioterapista l'accesso derivante dall'assegnazione. Il nuovo riceve storico, piano invariato e avviso di revisione. L'account paziente resta invariato. |
| S8-08 | P1 | DEMO-01 | Inviare e reinviare l'invito soltanto via email, senza QR. Provare attivazione, accesso senza piano e rifiuto del riuso dell'invito. |
| S8-09 | P1 | PAT-01 | Archiviare un percorso concluso e conservare lo storico. Solo la segreteria riattiva il paziente sulla stessa scheda per un nuovo percorso. Impedire due percorsi attivi contemporanei. |
| S8-10 | P1 | ORG-01 | Ripristinare la demo locale e ritrovare gli stessi dati fittizi, senza duplicati né contatti con servizi online. |
| S8-11 | P0 | ORG-01, ORG-02, PAT-01 | Verificare permessi e dinieghi nell'app e nel database, anche con richieste dirette, sessioni già aperte e identificativi di un'altra clinica. |

## Prova di accettazione e ambiente

Usare Supabase locale, Mailpit, test SQL e Playwright con sessioni distinte. Dataset proposto per S8-10, in totale su due cliniche, con 2 amministratori, 2 addetti alla segreteria, 5 fisioterapisti e 30 pazienti (15 con percorso attivo, 5 dimessi, 10 in attesa di valutazione).

Seguire un paziente dalla registrazione all'attivazione via email. Con un piano fittizio già pubblicato, verificare prima il diniego al secondo professionista e poi il passaggio delle autorizzazioni al cambio di assegnazione. Ripetere dopo sospensione. Verificare l'isolamento della seconda clinica durante l'intera prova. Registrare ambiente, esito ed evidenze per ciascun ID prima della chiusura.

## Verifiche aperte e limiti

- Prima di scegliere l'implementazione, verificare in locale con Supabase come separare identità, inviti, recupero e sessioni per account distinti con la stessa email.
- Dashboard definitive, co-branding, anteprime commerciali, motore clinico, seduta guidata, PWA e fatturazione restano fuori perimetro. Usare percorsi fittizi già conclusi per la riattivazione, senza anticipare FU-03.
- La visibilità clinica dell'admin resta soggetta a LEG-01 prima dell'uso con dati reali. Privacy e consensi restano aperti.
- Revisione documentale su Windows e PowerShell, base Git `402b0018`. Confrontati gli obiettivi con le appartenenze multi-studio e gli inviti QR esistenti. Controlli limitati a collegamenti locali, riferimenti agli undici interventi e diff Markdown. Nessuno sviluppo, reset locale, test applicativo o rilascio.

## Criteri precedenti rinviati alla fase 5

Conservare gli ID originari per E2E-01. S8-C è aggiornato alla nuova matrice dei permessi.

| ID | Ambito | Criterio |
|---|---|---|
| S8-A | DEV-01 | Ripetere audit completo e di produzione, applicare aggiornamenti compatibili e documentare segnalazioni residue, impatto e azione prevista. |
| S8-B | Percorso completo | Ripetere due volte la prova da dati iniziali ripristinabili. Il fisioterapista assegnato vede il feedback della seduta una sola volta. |
| S8-C | PIL-01 · Permessi | Verificare i permessi anche nel database. Segreteria senza altri ruoli, altro studio e fisioterapista precedente senza ulteriori permessi non vedono schede cliniche. Admin legge senza modificare. Dopo revoca le richieste successive sono negate. |
| S8-D | PIL-01 · Dati | Per account, inviti, schede, piani, sedute e registri distinguere comportamento attuale, decisioni mancanti e responsabilità. Registrare i blocchi prima del pilot. |

### Test della fase 5

Prevedere audit npm, lint, TypeScript, build, test SQL, posta e accessi, Playwright con sessioni separate. Verificare invito riutilizzato, sessione aperta durante la revoca e doppio invio. Annotare ambiente, esiti e limiti per ciascun criterio.

Sviluppo e test da avviare. Restano nel backlog UX-10–14, MAIL-01 e CL-01. La chiusura tecnica non autorizza il pilot, il rilascio in produzione o l’uso di dati reali.
