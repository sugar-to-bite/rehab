# Sprint 8 · Fondamenta per le cliniche

**Proposta aggiornata · Perimetro da confermare.** L'ordine delle cinque fasi è concordato. La precedente proposta di prova completa passa alla fase 5. Nessuno sviluppo avviato in questa revisione.

[Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Permessi](../requirements.md) · [Decisioni aperte](../open-questions.md)

## Obiettivo

Predisporre una clinica con account distinti, separare le responsabilità e preservare la continuità del paziente. Preparare DEMO-01 con soli dati fittizi.

## Funzionalità e criteri di accettazione proposti

| ID | Funzionalità | Prova attesa |
|---|---|---|
| ORG-01 | Attivazione e isolamento | Creare due cliniche e provare che account distinti della stessa persona non condividono schede o accessi. |
| ORG-02 | Personale e autorizzazioni | Admin sospende e riattiva il personale. Verificare lettura senza modifiche cliniche e assenza di accessi clinici per la segreteria anche tramite richieste dirette. |
| DEMO-01 | Registrazione e invito | La segreteria registra, assegna e invita via email. Verificare accesso senza piano, assenza del QR e rifiuto del riuso dell'invito. |
| PAT-01 | Continuità | Riassegnare a sessione aperta. Verificare perdita immediata dell'accesso precedente, storico e piano invariati e segnalazione al nuovo assegnatario. Solo la segreteria riattiva un dimesso. Impedire due percorsi attivi. |

## Decisioni aperte

Chiarire migrazione delle appartenenze multiple, unicità email, ruoli cumulabili e sospensione con pazienti assegnati. La lettura clinica dell'admin è un cambiamento rispetto allo Sprint 6 da sottoporre al legale prima dei dati reali.

## Test e limiti

Proposti Supabase locale, Mailpit, test SQL e Playwright con sessioni separate. Lasciare invariati i servizi online. Nessun test eseguito per questa proposta.

## Criteri precedenti rinviati alla fase 5

Conservare gli ID originari per E2E-01. S8-C è aggiornato alla nuova matrice dei permessi.

| ID | Ambito | Criterio |
|---|---|---|
| S8-A | DEV-01 | Ripetere audit completo e di produzione, applicare aggiornamenti compatibili e documentare segnalazioni residue, impatto e azione prevista. |
| S8-B | Percorso completo | Ripetere due volte la prova da dati iniziali ripristinabili. Il fisioterapista assegnato vede il feedback della seduta una sola volta. |
| S8-C | PIL-01 · Permessi | Verificare i permessi anche nel database. Segreteria, altro studio e fisioterapista precedente non vedono schede cliniche. Admin legge senza modificare. Dopo revoca le richieste successive sono negate. |
| S8-D | PIL-01 · Dati | Per account, inviti, schede, piani, sedute e registri distinguere comportamento attuale, decisioni mancanti e responsabilità. Registrare i blocchi prima del pilot. |

## Test e limiti

Prevedere audit npm, lint, TypeScript, build, test SQL, posta e accessi, Playwright con sessioni separate. Verificare invito riutilizzato, sessione aperta durante la revoca e doppio invio. Annotare ambiente, esiti e limiti per ciascun criterio.

Sviluppo e test da avviare. Restano nel backlog UX-10–14, MAIL-01 e CL-01. La chiusura tecnica non autorizza il pilot, il rilascio in produzione o l’uso di dati reali.
