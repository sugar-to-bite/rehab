# Sprint 8 · Prova completa con dati fittizi

**Proposto il 23 dicembre 2026 · In attesa di approvazione.**

[Roadmap](../roadmap.md) · [Backlog](../backlog.md) · [Sprint 7](sprint-7.md)

## Obiettivo

Rendere ripetibile la prova di un percorso completo e individuare i blocchi tecnici prima del pilot. Budget di 0 €.

## Decisioni aperte e raccomandazioni

1. Affrontare DEV-01 e la parte tecnica di PIL-01. Attendere KB-01 e revisione clinica per PRO-01.
2. Usare Supabase locale e Mailpit. La Preview condivide il database di produzione. Lasciare invariati i servizi online.
3. Simulare due studi, un amministratore, due fisioterapisti e un paziente con account distinti. Coprire invito, conferma, piano, seduta, feedback e revoca.
4. Documentare accessi, archiviazione, conservazione e cancellazione. Rinviare le cancellazioni automatiche fino alla definizione dei criteri.
5. Correggere i difetti bloccanti riproducibili e registrare i rischi residui. Decidere separatamente il passaggio a dati reali.

## Funzionalità e criteri di accettazione proposti

| ID | Ambito | Criterio |
|---|---|---|
| S8-A | DEV-01 | Ripetere audit completo e di produzione, applicare aggiornamenti compatibili e documentare segnalazioni residue, impatto e azione prevista. |
| S8-B | Percorso completo | Ripetere due volte la prova da dati iniziali ripristinabili. Il fisioterapista assegnato vede il feedback della seduta una sola volta. |
| S8-C | PIL-01 · Permessi | Verificare i permessi anche nel database. Amministratore senza ruolo clinico e altro studio non vedono schede cliniche. Dopo revoca le richieste successive sono negate. |
| S8-D | PIL-01 · Dati | Per account, inviti, schede, piani, sedute e registri distinguere comportamento attuale, decisioni mancanti e responsabilità. Registrare i blocchi prima del pilot. |

## Test e limiti

Prevedere audit npm, lint, TypeScript, build, test SQL, posta e accessi, Playwright con sessioni separate. Verificare invito riutilizzato, sessione aperta durante la revoca e doppio invio. Annotare ambiente, esiti e limiti per ciascun criterio.

Sviluppo e test da avviare. Restano nel backlog UX-10–14, MAIL-01 e CL-01. La chiusura tecnica non autorizza il pilot, il rilascio in produzione o l’uso di dati reali.
