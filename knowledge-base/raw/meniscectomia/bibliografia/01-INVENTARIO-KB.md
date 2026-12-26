# KB-01 — Inventario documentale per il pilota APM

Versione 0.1, 25 dicembre 2026. **Bozza documentale per revisione, non approvata clinicamente.** Condivisione documentale autorizzata il 26 dicembre, distinta dall'approvazione clinica e dal deploy. Intervento: meniscectomia parziale isolata. Base software: `7fdac054929c508d086499f4e32cbbce8a498067`, `main` di `sugar-to-bite/rehab`.

Provenienza: biblioteca documentale REHAB di Fulvio; consolidamento editoriale iniziale 20 ottobre 2026, integrazioni successive indicate separatamente. Contributo Codex: inventario, organizzazione e sintesi per KB-01. L'autore e il revisore clinico di ciascun testo non sono attestati da questo inventario; nessuna firma clinica attribuita per inferenza. Per gli autori delle fonti primarie vedere i record bibliografici e i PDF originali.

## Ambito e metodo

Inventariati **26 Markdown della KB consolidata e 11 supporti selezionati: 37 file di origine**. Non è un censimento dell'intera biblioteca, delle cache o dei dossier storici. Ogni file è identificato da percorso relativo alla biblioteca originale, titolo, versione dichiarata quando disponibile, dimensione e SHA-256. I percorsi di origine sono riferimenti archivistici, non file già esportati né link disponibili nel repository. Il manifesto locale collega i documenti originali. Una versione non numerata rimane tale: l'hash identifica la copia, non inventa un'edizione.

Il catalogo contiene **154 schede univoche: 137 MEN-KU, 2 MEN-CAND-BRO, 3 MEN-CAND-APM e 12 TRN-KU**. Le regole canoniche sono **16 MEN-REG e 8 TRN-REG**. Nessuna cancellazione, fusione, promozione di candidati o rinumerazione. I tre MEN-PROP-BRO e le otto schede esercizio sono oggetti distinti, non ulteriori KU/regole da sommare.

La selezione per il pilota è una classificazione editoriale di pertinenza, non una conferma di applicabilità clinica di ogni frase. Anche le schede selezionate possono contenere passaggi su riparazione, root o altre popolazioni: il riferimento non trasferisce quei passaggi all'APM. Tutto resta in bozza; **nessuna regola è attivabile**.

Lettura corrente: metadati e struttura di tutte le 154 schede, testi e moduli pertinenti alle schede del pilota, registri di verifica e proposte successive. Non si dichiara una nuova verifica clinica integrale di tutte le 154 proposizioni. Riutilizzate le verifiche pregresse; ricontrollata la presenza e l'integrità delle 14 copie PDF registrate, senza nuova estrazione, nuova lettura PDF o ricerca di aggiornamenti/errata. Le informazioni bibliografiche sotto derivano dal registro esistente.

## Documenti di origine

Data di rilevazione di tutti i record: 2026-12-25. Titoli e versioni sono quelli ricavabili dai documenti; gli aggiornamenti di copertura successivi prevalgono sulle note storiche all'interno dello stesso file. I casi storici e la baseline TXT sono censiti nei metadati ma non esportati nei contenuti.

L'hash di `OPEN_POINTS.md` identifica lo snapshot letto per la redazione, **prima della sola appendice tecnica KB-01 del 25 dicembre**. Il corpo precedente è preservato byte per byte; la nota aggiunta registra questa consegna senza cambiare stati clinici. Manifesto e controllo locale distinguono esplicitamente le due parti. Nessun altro file di origine è stato modificato.

| Record / percorso nella biblioteca | Titolo / versione | Byte | SHA-256 |
| --- | --- | ---: | --- |
| DOC-001 · `Knowledge base/REHAB-KB/00-INDICE.md` | REHAB — knowledge base consolidata · v0.1; snapshot 2026-12-25 | 6085 | `6a609501a59c43b2b74ce83e5f5f814c4daca619653297a18829e693abf556aa` |
| DOC-002 · `Knowledge base/REHAB-KB/01-KNOWLEDGE-UNITS.md` | REHAB — catalogo unico delle Knowledge Units · v0.1; snapshot 2026-12-25 | 165107 | `04e5d6e0d6346cb61f7ec0eb4c2c1560159664b23a8ed5f03b7bd42ca24e0c8f` |
| DOC-003 · `Knowledge base/REHAB-KB/02-FONTI.md` | Registro fonti consolidato · non numerata nel metadato estratto; snapshot 2026-12-25 | 13436 | `4414ea3df4ac116096ac1263beb683d9c83554401c1f0521e2e55da4561a9978` |
| DOC-004 · `Knowledge base/REHAB-KB/03-SCALE-E-MISURE.md` | Scale verificate e normalizzazione — specifica proposta · v0.2; snapshot 2026-12-25 | 17649 | `3966bd045a7a3413c91394195e6667e1f36ac8effc0d9b5cf399698d13b47700` |
| DOC-005 · `Knowledge base/REHAB-KB/04-SCHEDE-ESERCIZIO.md` | Menisco — schede operative e addenda proposti · v0.1; snapshot 2026-12-25 | 8050 | `225f0b881c2d3b4c6312359691d0347200c9f615b45ce4432da603c18604b285` |
| DOC-006 · `Knowledge base/REHAB-KB/05-MAPPA-ID.md` | Mappa unica degli ID e verifica delle attribuzioni · non numerata nel metadato estratto; snapshot 2026-12-25 | 28018 | `6bc4294b244ba18951f000acf2d8b675ba5627b4c1752ae2e4beb7b3746cbf56` |
| DOC-007 · `Knowledge base/REHAB-KB/06-CHECK-UTENTE.md` | Cosa devi controllare tu · non numerata nel metadato estratto; snapshot 2026-12-25 | 10352 | `8eacb95d7e0ffa8d7aa97a26ffb54987ac0a1b5408ab3cbdab2b5026b1baf540` |
| DOC-008 · `Knowledge base/REHAB-KB/07-VERIFICHE-DOCUMENTALI.md` | Verifiche documentali del consolidamento · non numerata nel metadato estratto; snapshot 2026-12-25 | 11283 | `5fec28d5f5ca2b871ddd35dc97781093069916f2e607eca1ea762c55ee41be65` |
| DOC-009 · `Knowledge base/REHAB-KB/08-VALIDAZIONE.md` | Controlli del consolidamento · non numerata nel metadato estratto; snapshot 2026-12-25 | 3591 | `dd575a9aa89d285211be2bdc20f150b9e1ffe680bf6303ce023faab46e3c314b` |
| DOC-010 · `Knowledge base/REHAB-KB/09-CONTRATTO-APP.md` | Contratto documentale per l'app · non numerata nel metadato estratto; snapshot 2026-12-25 | 3944 | `47b9f7fe53f5ff41846589f3bea8d82b1b67c9f71cd72e6180141b89a025e4ab` |
| DOC-011 · `Knowledge base/REHAB-KB/10-CHECK-GUIDATO-MENISCECTOMIA.md` | Check guidato — meniscectomia parziale isolata · non numerata nel metadato estratto; snapshot 2026-12-25 | 4536 | `fa53d98d1c472b21116db76cf553231212aabac42c10c99feb103980b94276a2` |
| DOC-012 · `Knowledge base/REHAB-KB/casi/CASO-MENISCECTOMIA-MEDIALE-TENNIS.md` | Protocollo di esercizio — meniscectomia mediale sinistra, obiettivo tennis · non numerata nel metadato estratto; snapshot 2026-12-25 | 13233 | `1a1b48ed3d8b4f8e9a2c8be194c856ff399ec0a4499c97ff0bbefeddbbcb2e7b` |
| DOC-013 · `Knowledge base/REHAB-KB/casi/SCHEDA-BREVE-RISPOSTA-ESERCIZIO.md` | Scheda breve — esercizi e risposta del ginocchio · non numerata nel metadato estratto; snapshot 2026-12-25 | 3420 | `9f4a104e72f463447f0ab1925fb2e63138f50015f646f671c83ee1dfc3910aad` |
| DOC-014 · `Knowledge base/REHAB-KB/moduli-menisco/00-INDICE.md` | Moduli clinici proposti — menisco · v0.2; snapshot 2026-12-25 | 3257 | `4847a3ddd53eeca4d22b0c4e567644f4049587e8a6c5473b827e67bf193e5d22` |
| DOC-015 · `Knowledge base/REHAB-KB/moduli-menisco/01-CONTESTO.md` | MEN-MOD-01 — Contesto e conoscenze descrittive · v0.1; snapshot 2026-12-25 | 2753 | `162e4728318d229dcf268b752f4f4e31344a376a00f9548d64ac9fb2fc2fe73f` |
| DOC-016 · `Knowledge base/REHAB-KB/moduli-menisco/02-SCREENING.md` | MEN-MOD-02 — Screening e orientamento diagnostico · v0.1; snapshot 2026-12-25 | 5833 | `d5896bbcf1a74f3ceb76670bea32d4ec934e4d69dd6e174eacd57092a1e3bcfa` |
| DOC-017 · `Knowledge base/REHAB-KB/moduli-menisco/03-VALUTAZIONE.md` | MEN-MOD-03 — Valutazione e rivalutazione · v0.2; snapshot 2026-12-25 | 4057 | `2c1e7c1419c1fdf27f39e211ea87dd43c254bdf417f52c09b43e7be4f7ad4d43` |
| DOC-018 · `Knowledge base/REHAB-KB/moduli-menisco/04-NON-OPERATIVO.md` | MEN-MOD-04 — Gestione non operativa · v0.1; snapshot 2026-12-25 | 3730 | `ee00a320fce08f0d0b7a47e088f8c3e35ab46f5f0077f345fb5fb3f6d9d287c6` |
| DOC-019 · `Knowledge base/REHAB-KB/moduli-menisco/05-MENISCECTOMIA.md` | MEN-MOD-05 — Dopo meniscectomia parziale · v0.2; snapshot 2026-12-25 | 7184 | `cb2a520c2d0366a31824fe5e86d5ca6036597d7c2d97584cb6b55589bf8a4d13` |
| DOC-020 · `Knowledge base/REHAB-KB/moduli-menisco/06-RIPARAZIONE.md` | MEN-MOD-06 — Dopo riparazione meniscale · v0.2; snapshot 2026-12-25 | 5251 | `4f901d1700b07a612241c91c57b4f2773b1cdf3aab691bd872341aef85d33bb1` |
| DOC-021 · `Knowledge base/REHAB-KB/moduli-menisco/07-RITORNO-SPORT.md` | MEN-MOD-07 — Ritorno all'attività e allo sport · v0.1; snapshot 2026-12-25 | 3110 | `8ece41b7804ac9e83d6f8102b4295dba0a220121ead613025cb165949eba80a9` |
| DOC-022 · `Knowledge base/REHAB-KB/moduli-menisco/08-EVIDENZE-LIMITI.md` | MEN-MOD-08 — Evidenze, limiti e correzioni proposte · v0.2; snapshot 2026-12-25 | 7239 | `4a3ee259f00c73237f5ce4043c3d9dc567a93a03d06b8075bd73d5b84b6a6bcf` |
| DOC-023 · `Knowledge base/REHAB-KB/moduli-menisco/09-RICOSTRUZIONE.md` | MEN-MOD-09 — Ricostruzione, trapianto e scaffold · v0.1; snapshot 2026-12-25 | 2377 | `7d92c7cfb0ed9e0833a59f755d1b502429936e69d6b67d7ed32d5e05b65636bf` |
| DOC-024 · `Knowledge base/REHAB-KB/moduli-trasversali/01-DOSAGGIO.md` | TRN-MOD-01 — Obiettivi, misure e dosaggio · v0.1; snapshot 2026-12-25 | 6196 | `25fea54c5e8dcb943e02a9422c23024129015c6b93188eaa56981e819300a193` |
| DOC-025 · `Knowledge base/REHAB-KB/moduli-trasversali/02-PROGRESSIONE-E-MONITORAGGIO.md` | TRN-MOD-02 — Progressione, recuperi e monitoraggio · v0.1; snapshot 2026-12-25 | 5250 | `e28169116ebf810d1ed6b6bfda00d9d0287c56c6e7265222ecb60e92f9c032a5` |
| DOC-026 · `Knowledge base/REHAB-KB/moduli-trasversali/03-TECNICA-E-AEROBICO.md` | TRN-MOD-03 — Tecnica, capacità aerobica e allenamento concorrente · v0.1; snapshot 2026-12-25 | 6665 | `ddf8648640eeb351af2b8037c6eb335164f5b2de6c2d2065828a5fe56c6c56d9` |
| DOC-027 · `OPEN_POINTS.md` | REHAB — Open points · non numerata nel metadato estratto; snapshot 2026-12-25 | 33775 | `46aa446a1b3ef8fb2b180c4ad9997020108851164c328e97be3d2a846d96b6a9` |
| DOC-028 · `Knowledge base/Knee/Meniscus/KU DATABES REVISIONATO.txt` | titolo/autore non estratti; baseline storica indicata da utente · non numerata nel metadato estratto; snapshot 2026-12-25 | 45287 | `1a01addcc338b839527b9c53d5bde40e1a2c85c1600decc7b2b4af1bc0130bbc` |
| DOC-029 · `Revisione/2026-10-13-menisco/06-SCALE-E-NORMALIZZAZIONE.md` | Scale verificate e normalizzazione — specifica proposta · v0.2; snapshot 2026-12-25 | 14218 | `c10f2295d3c6afd20c17f2b517cce9dded5e7e31220a88f3d930fc3681547ff7` |
| DOC-030 · `Revisione/2026-10-19-articoli-meniscectomia/01-FONTI-E-COPERTURA.md` | Fonti e copertura effettiva · non numerata nel metadato estratto; snapshot 2026-12-25 | 9514 | `304073fa245d03f94aac7f87c4958b5bfb255402103901231c8c662ed094b0c1` |
| DOC-031 · `Revisione/2026-10-19-articoli-meniscectomia/02-CONFRONTO-EVIDENZE.md` | Confronto clinico e verifica critica · non numerata nel metadato estratto; snapshot 2026-12-25 | 10838 | `f73c6bf4f05ec50aa5785bbf45621a37ca5e6f757a74cd5519e78fb5fad269e9` |
| DOC-032 · `Revisione/2026-10-19-strength-conditioning/01-FONTI-E-COPERTURA.md` | Fonti, identità e copertura della lettura · non numerata nel metadato estratto; snapshot 2026-12-25 | 7685 | `12f5b8b6ffbe678dd41d88d244cafe0f94790e8d2f6e0e8a92328fa637dd3ea8` |
| DOC-033 · `Revisione/2026-11-19-grieve-completamento/00-PROPOSTA.md` | Grieve completato — proposte per la meniscectomia · non numerata nel metadato estratto; snapshot 2026-12-25 | 2779 | `b9a57011ecf76c973e18353aa9ade4b4039ad1270a3c4c54eb9533c686e337d2` |
| DOC-034 · `Revisione/2026-11-19-grieve-completamento/01-FONTI-E-COPERTURA.md` | Fonte, copertura conclusa e verifica visiva · non numerata nel metadato estratto; snapshot 2026-12-25 | 10463 | `069e4b57b7d4bc86dd5e6702c674591a4dd0e0ff22cd54c8728fbae98d014304` |
| DOC-035 · `Revisione/2026-11-19-grieve-completamento/03-KU-PROPOSTE.md` | Quindici addenda KU — versione aggiornata · non numerata nel metadato estratto; snapshot 2026-12-25 | 15379 | `302be8f33f8ecca6a5f43c0554b2fdbb68b2a624f257589c51d80c24cc3fc155` |
| DOC-036 · `Revisione/2026-11-19-grieve-completamento/04-REGOLE-PROPOSTE.md` | Quattro addenda alle regole — versione aggiornata · non numerata nel metadato estratto; snapshot 2026-12-25 | 6382 | `6a64b8052a1be2d6bf329627502fa917cfad73e875093d00ba76f94b5bf38cce` |
| DOC-037 · `Revisione/2026-11-19-grieve-completamento/05-CHECK-E-VERIFICHE.md` | Elenco aggiornato delle verifiche per l’utente · non numerata nel metadato estratto; snapshot 2026-12-25 | 6902 | `8fcdcd9bde0896661eb9fe78c077cb6d28daa0f9d9c3557858833e7b8e329880` |

## Fonti primarie registrate e copertura pregressa

**13 documenti bibliografici distinti e una copia duplicata del consensus I**, con 14 hash di file. Nessun doppio conteggio del duplicato, delle revisioni con RCT sovrapposti o del follow-up Ericsson. Le verifiche primarie mirate citate nel registro non sono nuove KU né nuovi PDF in questo conteggio. Le fonti TKA restano in un catalogo separato e fuori dal pilota.

| ID fonte | Identità riportata dal registro | Copertura pregressa / limite | SHA-256 ricontrollato |
| --- | --- | --- | --- |
| APM-MA | Ma et al. 2022; DOI 10.1136/bmjopen-2021-055810 | Corpo PDF 1–9, riferimenti pertinenti; tabelle/figure5–8. AP07 aggiunto il 20 ottobre. | `8d14c9667ab50415ddf0de6903cab5f9e12f39989a192552d0b2406440f871ea` |
| APM-NUT | Nutarelli et al. 2021; DOI 10.1001/jamanetworkopen.2021.11582 | Corpo PDF 1–10, riferimenti pertinenti; tabelle/figure PDF3,5,7. | `85eb56379d298d28156648d06de6bc81e5dce7b69cf2d3a68dbd5fab4afd52b4` |
| APM-VIV | Vivekanantha et al. 2023; DOI 10.1097/PHM.0000000000002198 | Corpo PDF 1–8, riferimenti pertinenti; figure/metodi2,4,5,7; supplemento non acquisito. | `758ec5bdd59464a8e7b57a1da479296d221ba1415d29d7421531b41c4456939a` |
| APM-DIA | Dias et al. 2013; DOI 10.2519/jospt.2013.4255 | Corpo PDF 1–16, riferimenti pertinenti, controlli visivi forest plot14–15. | `d00e5b1d6b5d2d4d06b3ca690500921426cfa5e1eed42a69bde4ed524ecdb6dd` |
| ALIAS-CONSENSUS-I | Seconda copia consensus I; stesso DOI | Confronto testuale12pagine con fonte precedente: variazioni non cliniche, non nuova evidenza. | `1183d0527428634da01cb6e4c8b99ad5a1b931aa1b64cb270147e072fa5947b6` |
| SRC-ESSKA-MENISCUS-REHAB-P1-2025 | Consensus I, Pujol et al. 2025; DOI 10.1002/ksa.12674 | Sezioni cliniche/metodi e tabelle 1–2; conflitti conservati. | `3b0f352e7a40e8da7ef91273055e3766645225e3e44aaea123f33387642a6555` |
| SRC-ESSKA-MENISCUS-REHAB-P2-2025 | Consensus II, Prill et al. 2025; DOI 10.1002/ksa.12689 | Non operativo, misure, prevenzione e RTS nelle sezioni dichiarate. | `eb40be43b3cdc1dc32d11ef438dc8b2337b5b27d16526eed1b049a5745f80fed` |
| SRC-JOSPT-MENISCUS-2018 | JOSPT 2018; DOI 10.2519/jospt.2018.0301 | A4–A26, sezioni meniscali e modello; riesaminate attribuzioni delle 137 KU. | `a8cf6f57acc6520467d783bfd7194cc6f5db2e1accac2850ae75277bdd79cf83` |
| SRC-BROTZMAN-WILK-2004-ED2-IT | Brotzman/Wilk; originale 2003, italiano 2004, seconda edizione | Menisco 315–319/PDF 331–335 completo; esame pertinente PDF 267–278; non intero libro. | `df81dd2e14fda32fc1a8ce95ca4d85bbedaca6d28c80ae3fc9a812c73b5c1bc9` |
| SRC-TURNER-COMFORT-2018 | Advanced Strength and Conditioning, Turner/Comfort 2018 | PDF 68–72,137–142,179–187,230–241 selezionate,361–372 selezionate; non intero volume. | `b21a5b30516c8bf7b58e8f12248e672c09d99e3052cc94876376b852a68ef6cf` |
| SRC-NSCA-ESSENTIALS-2016-ED4 | Essentials of Strength Training and Conditioning, quarta edizione, copyright 2016 | Dosaggio/progressione PDF 456–483, aerobico 577–583, reconditioning 627–634, sezioni dichiarate. | `6573c943d4ff16dddaecd0fd7b32c3f8afd3f2e6944341465d4ec9dfc9b5deff` |
| SRC-NSCA-TECHNIQUE-2016-ED3 | Exercise Technique Manual for Resistance Training, terza edizione, copyright 2016 | Identità/sicurezza, PDF 131–147 e161–167; video non visionati. | `0f36621547ac12443f26a8bdc9a3c136f55a9f1b6f307bf640ca3a2517f89c1e` |
| SRC-GRIEVE-2015-ED4 | Jull, Moore, Falla, Lewis, McCarthy, Sterling (curatori), Grieve's Modern Musculoskeletal Physiotherapy, quarta edizione, Elsevier 2015, ISBN 9780702051524; manuale collettaneo | Stato corrente 19 novembre: 669/669 pagine e 53 capitoli; controlli visivi mirati. Il precedente 94/669 resta storico. | `75493ef4b74ccb78491798a1323b5f1d2b545f64aa817bde7484fbbbcdd45880` |
| SRC-BUNZLI-FEAR-2017 | Bunzli, Smith, Schütze, Lin, O'Sullivan; JOSPT 2017;47(9):628–636; DOI 10.2519/jospt.2017.7434; clinical commentary | Corpo PDF 1–9 / stampate 628–636; PDF 10–13 lista citanti, non nuovi risultati. | `7fef3344324e2eb2723aec5baac7fedcdbf104c149e32861e6e5fff05a712f16` |

JOSPT e i due consensus hanno sistemi di grading differenti. La lettera è sempre associata alla fonte e alla singola affermazione; livello dello studio e accordo degli esperti restano separati. I manuali e le traduzioni applicative non ricevono un grado clinico inventato. Ma riporta GRADE molto basso per gli esiti aggregati; Nutarelli basso/molto basso; Vivekanantha usa Detsky/MINORS e non diventa GRADE alto. Dias può essere già sottostante alla CPG: ricitarlo non è una replica indipendente.

## Tutte le 154 schede, ID conservati

La colonna «Ruolo» descrive solo la selezione documentale. Per tutte: stato clinico **bozza**, utilizzo attivo **no**. La provenienza iniziale della scheda non esaurisce le integrazioni successive: fanno fede i riferimenti puntuali della singola scheda e dei moduli, senza attribuzione automatica alla sola CPG.

| ID | Titolo corrente | Modulo o natura | Ruolo nel dossier |
| --- | --- | --- | --- |
| MEN-KU-0001 | Origine delle lesioni | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0002 | Pattern ed eziologia | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0003 | Età e pattern | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0004 | Associazione con LCA | 01-CONTESTO | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0005 | Ritardo della ricostruzione LCA | 01-CONTESTO | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0006 | Funzioni dei menischi | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0007 | Menisco mediale e laterale | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0008 | Meccanismo traumatico | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0009 | Età e lateralità | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0010 | Età e trattamenti osservati | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0011 | Sintomi meccanici | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0012 | Dolorabilità della rima | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0013 | Presentazione dopo trauma | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0014 | Presentazione degenerativa | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0015 | Integrazione diagnostica | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0016 | Lesioni concomitanti | 01-CONTESTO | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0017 | Conservazione del tessuto meniscale | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0018 | Descrizione della lesione e della riparazione | 01-CONTESTO | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0019 | Caratteristiche e obiettivi della persona | 01-CONTESTO | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0020 | Test di McMurray | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0021 | Test di Thessaly | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0022 | Valutazione combinata | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0023 | Anamnesi | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0024 | Versamento | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0025 | ROM attivo e passivo | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0026 | Blocco, catching e limitazione dolorosa | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0027 | Limitazioni funzionali | 03-VALUTAZIONE | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0028 | Valutazione e imaging | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0029 | RM come supporto | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0030 | Reperti meniscali incidentali | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0031 | Decisione condivisa | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0032 | Misura del dolore | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0033 | Meccanismo e insorgenza | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0034 | Tolleranza al carico | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0035 | ROM attivo e passivo documentati separatamente | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0036 | Valutazione ligamentosa associata | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0037 | Indicazione alla RM | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0038 | Rilevanza clinica della RM | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0039 | Indicazione alla valutazione medica | 02-SCREENING | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0040 | Pianificazione individuale | 01-CONTESTO | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0041 | Riabilitazione orientata ai deficit | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0042 | Recupero della mobilità | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0043 | Attivazione, forza e funzione muscolare | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0044 | Controllo neuromuscolare | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0045 | Recupero delle attività | 05-MENISCECTOMIA | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0046 | Progressione del carico e caratteristiche dell'esercizio | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0047 | Criteri di attività e tempi della riparazione | 07-RITORNO-SPORT | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0048 | Educazione | 01-CONTESTO | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0049 | Uso delle evidenze | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0050 | Valutazione integrata | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0051 | Misure per le decisioni | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0052 | Misure dei deficit | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0053 | Test funzionali | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0054 | Obiettivi misurabili | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0055 | Obiettivi della persona | 01-CONTESTO | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0056 | PROM specifici del ginocchio | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0057 | Lysholm modificata | 03-VALUTAZIONE | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0058 | Livello di attività | 03-VALUTAZIONE | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0059 | Salute generale | 03-VALUTAZIONE | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0060 | Qualità di vita del ginocchio | 03-VALUTAZIONE | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0061 | Hop test | 03-VALUTAZIONE | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0062 | Batteria hop | 03-VALUTAZIONE | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0063 | Tempi della valutazione dei deficit | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0064 | Misure meniscali | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0065 | Performance nella fase iniziale | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0066 | Mobilizzazione precoce entro protezioni specifiche | 06-RIPARAZIONE | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0067 | Carico precoce dopo sutura: possibilità condizionata | 06-RIPARAZIONE | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0068 | Ritorno progressivo dopo sutura: specificare l'attività | 06-RIPARAZIONE | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0069 | Esercizio nel percorso supervisionato | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0070 | Programma domiciliare e controllo della progressione | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0071 | Educazione all'esecuzione autonoma | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0072 | Esercizio di movimento | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0073 | Rinforzo progressivo del ginocchio | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0074 | Rinforzo dell'anca | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0075 | Allenamento neuromuscolare | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0076 | Stimolazione e rieducazione | 05-MENISCECTOMIA | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0077 | Setting, funzione, ROM e versamento: confronti distinti | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0078 | Performance e PROM dopo programmi differenti | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0079 | Esercizio rispetto a nessuna terapia: mantenere il contesto | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0080 | Evidenza cartilaginea indiretta | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0081 | Aderenza: limite della generalizzazione | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0082 | Hall: risultati neuromuscolari non uniformi | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0083 | Esercizio e chirurgia nelle lesioni degenerative | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0084 | Forza nel confronto esercizio/APM | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0085 | Recupero multidimensionale | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0086 | Performance e PROM complementari | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0087 | NMES/biofeedback dopo APM | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0088 | Biofeedback dopo sutura | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0089 | Rivalutazione e prosecuzione | 07-RITORNO-SPORT | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0090 | Indicatori del recupero | 07-RITORNO-SPORT | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0091 | Variabilità del recupero | 07-RITORNO-SPORT | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0092 | Decorso clinico | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0093 | Percorso non operativo e APM | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0094 | Deficit iniziali dopo APM | 01-CONTESTO | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0095 | Recupero nel lungo termine | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0096 | Fattori del ritorno allo sport | 07-RITORNO-SPORT | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0097 | Riparazione e APM nei giovani | 01-CONTESTO | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0098 | Età e tempi osservati di RTS | 07-RITORNO-SPORT | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0099 | Lateralità e tempi osservati | 07-RITORNO-SPORT | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0100 | Livello sportivo e RTS | 07-RITORNO-SPORT | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0101 | Riparazione e artrosi | 01-CONTESTO | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0102 | Ritorno all'attività precedente | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0103 | Lesione e artrosi | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0104 | Estensione della resezione | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0105 | Pattern degenerativo e artrosi | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0106 | Imaging ed esiti clinici | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0107 | Esposizioni lavorative | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0108 | Sport con cambi di direzione | 01-CONTESTO | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0109 | Fattori associati a lesioni root mediali | 01-CONTESTO | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0110 | Ritardo LCA oltre dodici mesi | 01-CONTESTO | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0111 | Reperti clinici meniscali | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0112 | Versamento ritardato | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0113 | Composizione del composito diagnostico | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0114 | Interpretazione del composito | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0115 | Reperto Thessaly a venti gradi | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0116 | Limiti dei test isolati | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0117 | Sede del dolore | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0118 | Esame clinico e RM | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0119 | RM nei casi incerti | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0120 | Ottawa knee rule | 02-SCREENING | inventariata; non selezionata nel nucleo del pilota |
| MEN-KU-0121 | Irritabilità e dose | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0122 | Tempo e irritabilità | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0123 | Rivalutazione dei deficit | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0124 | Fattori psicosociali | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0125 | Invio se quadro incoerente o recupero insufficiente | 02-SCREENING | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0126 | Screening prima della pianificazione | 02-SCREENING | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0127 | Diagnosi anatomica e pianificazione | 02-SCREENING | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0128 | Domini della valutazione | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0129 | Misure ripetute | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0130 | Dose e risposta | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0131 | Cyclette e cammino dopo APM | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0132 | Protocolli meno/più restrittivi dopo sutura | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0133 | Rinforzo isotonico/isocinetico | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0134 | Trattamento conservativo delle root degenerative | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0135 | Sintomi e struttura | 08-EVIDENZE-LIMITI | altro contesto o contenuto misto; non trasferito nel pilota |
| MEN-KU-0136 | Limite sulla prevenzione dell'artrosi | 08-EVIDENZE-LIMITI | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-KU-0137 | Classificazione dei deficit e scelta degli interventi | 03-VALUTAZIONE | riferimento candidato per il pilota; verificare ambito del passaggio |
| MEN-CAND-BRO-001 | Vascolarizzazione e potenziale di guarigione | scheda candidata di contesto/evidenza | contesto biomeccanico; non selezionata per il pilota |
| MEN-CAND-BRO-002 | Flessione, carico e sede della lesione | scheda candidata di contesto/evidenza | contesto biomeccanico; non selezionata per il pilota |
| MEN-CAND-APM-001 | Domicilio e supervisione: stima dipendente dall'analisi | scheda candidata di contesto/evidenza | evidenza APM candidata; non prescrittiva |
| MEN-CAND-APM-002 | Propriocezione: certezza e sensibilità | scheda candidata di contesto/evidenza | evidenza APM candidata; non prescrittiva |
| MEN-CAND-APM-003 | Rinforzo: interpretazione delle aggregazioni pre/post | scheda candidata di contesto/evidenza | evidenza APM candidata; non prescrittiva |
| TRN-KU-001 | Specificare la qualità da sviluppare | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-002 | Training status attuale e contesto clinico | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-003 | RM, ripetizioni eseguite e 1RM non sono sinonimi | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-004 | Percentuali e tabelle sono stime contestuali | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-005 | La dose deve descrivere più di serie e ripetizioni | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-006 | Progressione osservata, non aumento a calendario | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-007 | Recupero dipendente dal compito | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-008 | Cedimento non obbligatorio | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-009 | Carico esterno e risposta interna distinti | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-010 | Identificare variante, regolazioni e arco | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-011 | Prescrizione aerobica distinta dal rinforzo | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |
| TRN-KU-012 | Considerare tutte le attività e la fatica residua | biblioteca trasversale | supporto trasversale; nessuna dose APM dedotta |

Sintesi della selezione: 62 riferimenti meniscali candidati, 3 schede APM di evidenza e 12 supporti trasversali; 55 schede inventariate ma non selezionate nel nucleo, 20 di altri contesti/contenuti misti non trasferiti e 2 candidati Brotzman di contesto. Questi gruppi coprono 154 ID e non definiscono 77 regole prescrittive.

Attenzione specifica: MEN-KU-0047/0067/0068/0088/0132 riguardano anche o soprattutto riparazione; MEN-KU-0080/0081 hanno evidenza cartilaginea indiretta; MEN-KU-0134/0135 riguardano root degenerative e cointerventi. Non adottarli come efficacia, dose o protezione APM dal solo rinvio presente in un modulo.

## Tutte le 24 regole canoniche

Versione e testo di origine sono nei moduli censiti; tutte in bozza, senza approvazione clinica né implementazione/verifica di un motore KB. Le schede del pilota sono viste documentali delle regole esistenti, non nuove definizioni canoniche.

| ID | Titolo | Ruolo |
| --- | --- | --- |
| MEN-REG-001 | Appropriatezza prima del piano | scheda del nucleo pilota, non attiva |
| MEN-REG-002 | Ottawa Knee Rule nel trauma acuto | solo inventariata; non definita nel pilota |
| MEN-REG-003 | Rivalutazione e invio durante il recupero | scheda del nucleo pilota, non attiva |
| MEN-REG-004 | Integrare i reperti, evitare diagnosi da test singolo | solo inventariata; non definita nel pilota |
| MEN-REG-005 | Misure strutturate e ripetute | scheda del nucleo pilota, non attiva |
| MEN-REG-006 | Irritabilità e adattamento individuale | scheda del nucleo pilota, non attiva |
| MEN-REG-007 | Lesioni degenerative: percorso distinto | solo inventariata; non definita nel pilota |
| MEN-REG-008 | Lesioni traumatiche non operate: selezione clinica | solo inventariata; non definita nel pilota |
| MEN-REG-009 | Progressione con traguardi | scheda del nucleo pilota, non attiva |
| MEN-REG-010 | Esercizio, programma domiciliare e scelta del supporto | scheda del nucleo pilota, non attiva |
| MEN-REG-011 | Stimolazione e rieducazione neuromuscolare | scheda di supporto o successiva decisione, non attiva |
| MEN-REG-012 | Sottotipo e protezioni prima della progressione | solo inventariata; non definita nel pilota |
| MEN-REG-013 | Fasi dopo sutura | solo inventariata; non definita nel pilota |
| MEN-REG-014 | Readiness multidimensionale | scheda di supporto o successiva decisione, non attiva |
| MEN-REG-015 | Tempi indicativi e contesto | scheda di supporto o successiva decisione, non attiva |
| MEN-REG-016 | Percorso distinto dalle altre procedure | solo inventariata; non definita nel pilota |
| TRN-REG-001 | Verificare l'applicabilità prima del dosaggio | solo inventariata; non definita nel pilota |
| TRN-REG-002 | Prescrizione tracciabile e calcolo condizionato | scheda di supporto o successiva decisione, non attiva |
| TRN-REG-003 | Candidato alla progressione 2-for-2 | solo inventariata; non definita nel pilota |
| TRN-REG-004 | Selezionare recupero e margine di fatica | scheda di supporto o successiva decisione, non attiva |
| TRN-REG-005 | Diario descrittivo, senza predizione automatica d'infortunio | solo inventariata; non definita nel pilota |
| TRN-REG-006 | Compatibilità dell'esecuzione | solo inventariata; non definita nel pilota |
| TRN-REG-007 | Dose aerobica con metodo dichiarato | solo inventariata; non definita nel pilota |
| TRN-REG-008 | Pianificare la combinazione di sedute | solo inventariata; non definita nel pilota |

## Addenda e precedenza delle versioni

Il dossier `Revisione/2026-11-19-grieve-completamento/` aggiorna i testi delle proposte del 3 novembre; **non sostituisce le 15 KU canoniche**. Conservare entrambi i livelli senza fonderli come già approvati.

| Proposta del 19 novembre | KU interessata |
| --- | --- |
| P01 | MEN-KU-0041 |
| P02 | MEN-KU-0043 |
| P03 | MEN-KU-0046 |
| P04 | MEN-KU-0050 |
| P05 | MEN-KU-0052 |
| P06 | MEN-KU-0054 |
| P07 | MEN-KU-0070 |
| P08 | MEN-KU-0071 |
| P09 | MEN-KU-0073 |
| P10 | MEN-KU-0075 |
| P11 | MEN-KU-0090 |
| P12 | MEN-KU-0123 |
| P13 | MEN-KU-0124 |
| P14 | MEN-KU-0130 |
| P15 | MEN-KU-0137 |

Quattro addenda di regola, anch'essi proposti: MEN-REG-005/006/010/014. GR e BF restano supporti trasversali; BF riguarda lombalgia e paura del dolore, senza efficacia APM dimostrata da quel contesto. GT04 chiuso documentalmente per la lettura Grieve completa; GT01/GT02/GT03/GT05 mantengono i rispettivi stati, senza calcoli o parametri clinici nuovi.

## Lacune che la raccolta non risolve

- D00B e decisione 1 del check guidato: contenuti e dati minimi ancora da approvare; check sospeso.
- D11/AP04/SC09: nessuna dose iniziale o progressione ottimale post-APM ricavata per default; B01/B07 per ROM, attrezzo e calendari.
- AP01–AP07: supporto e setting da selezionare; limiti dei confronti, caratterizzazione delle procedure e anomalie di report non cancellati.
- D03/S01–S09/GT02: forme, lingua, scoring, applicabilità e condizioni d'uso delle scale; nessun questionario incorporato o punteggio ricalcolato in questa consegna. L'inventario non restringe il catalogo a IKDC/KOOS.
- D02/D09/B05: nessuna clearance dalla sola settimana, lateralità, PROM o percentuale di forza.
- D04 e SC03/SC04/SC10: composito diagnostico, DAPRE, tabella e soglie ACWR non diventano calcoli attivi.
- T03: struttura di raccolta disponibile; schema macchina, parser e generazione KB non implementati da questo dossier. T04: nessun push; effetti Vercel da verificare prima della pubblicazione.

Gli ID e gli stati provengono dal registro canonico `OPEN_POINTS.md` della biblioteca; la [vista dei punti aperti](../punti-aperti.md) serve alla consegna e non chiude o sostituisce quel registro.

[Indice](../README.md) · [Caso pilota](../protocollo/01-CASO-PILOTA-APM.md) · [Tre scenari fittizi](../casi-clinici/01-SCENARI-FITTIZI-APM.md)
