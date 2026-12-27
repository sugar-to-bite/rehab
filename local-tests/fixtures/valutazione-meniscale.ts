export type IntakeStep = { title: string; values: Record<string, string> };

// Caso simulato per il test dell'interfaccia. Non è un referto o una regola clinica.
export function meniscusCase(assessmentDate: string): IntakeStep[] {
  const operationDate = new Date(Date.parse(assessmentDate) - 14 * 86400000).toISOString().slice(0, 10);
  return [
    { title: "Intervento", values: {
      assessmentDate, side: "left", procedureConfirmed: "confirmed", operationDate,
      procedureSource: "report", associated: "absent", compartment: "medial",
      lesion: "TEST: meniscectomia parziale mediale sinistra descritta nel referto fittizio, senza procedure associate.",
    } },
    { title: "Screening", values: {
      screening: "appropriate", concerns: "absent", mechanical: "pain",
      mechanicalDetails: "TEST: flessione limitata dal dolore al termine del movimento, senza blocco persistente; andamento riferito in miglioramento.",
      modifiers: "present",
      modifierDetails: "TEST: terapia antalgica riferita e documentata nel caso simulato; annotare l'orario prima delle misure. Nessuna modifica terapeutica proposta.",
    } },
    { title: "Protezioni", values: {
      weightBearing: "tolerance",
      loadDetails: "TEST: carico secondo tolleranza come da indicazione chirurgica fittizia; condizioni e durata da riesaminare al controllo simulato.",
      allowedRom: "unrestricted", aids: "present",
      aidDetails: "TEST: due stampelle per gli spostamenti, regolate nel contesto della visita simulata; nessun tutore.",
      restrictions: "present",
      restrictionDetails: "TEST: attività con impatto sospese nell'indicazione fittizia fino alla revisione individuale. Non è una prescrizione per pazienti reali.",
      protectionSource: `TEST: indicazioni chirurgiche simulate del ${operationDate}, rilette alla valutazione del ${assessmentDate}.`,
      protectionValidity: "TEST: revisione alla successiva visita simulata; nessuna scadenza universale applicata.",
      conflicts: "concordant",
    } },
    { title: "Valutazione", values: {
      painScale: "nrs", painValue: "3",
      painContext: "TEST: NRS 0 nessun dolore, 10 massimo dolore immaginabile; 3/10 al ginocchio sinistro durante il cammino, rilevato alla visita simulata.",
      response: "TEST: cammino domestico riferito per 5 minuti con stampelle; fastidio durante l'attività e riduzione a riposo. Diario e andamento da osservare nella simulazione.",
      effusionStatus: "measured",
      effusionResult: "TEST: lieve versamento all'osservazione e alla palpazione nella visita simulata; nessuna scala ordinale attribuita.",
      activeRomStatus: "measured", extensionType: "deficit", extensionDegrees: "5", flexionDegrees: "110",
      romMethod: "TEST: goniometro, posizione supina; deficit di estensione 5°, flessione 110°, fastidio a fine flessione. Misure interamente simulate.",
      passiveStatus: "measured",
      passiveResult: "TEST: estensione con deficit di 3°, flessione 115° con goniometro in posizione supina; fastidio terminale. Misure simulate.",
      activationStatus: "measured",
      activationResult: "TEST: contrazione isometrica osservata e sollevamento della gamba; lag simulato di 0° con goniometro. Nessun criterio automatico di progressione.",
      gaitStatus: "measured",
      gaitResult: "TEST: cammino osservato per 10 metri con due stampelle; passo ridotto a sinistra e fastidio riferito 3/10. Dati simulati.",
      strengthStatus: "measured",
      strengthResult: "TEST: estensori del ginocchio sinistro 40 N, dinamometro portatile simulato, seduto con ginocchio a 60°, tre prove submassimali; dato tecnico fittizio, nessun confronto o soglia.",
      performanceStatus: "measured",
      performanceResult: "TEST: cinque alzate da una sedia con appoggio delle mani in 20 secondi; asimmetria osservata e fastidio 3/10. Compito simulato, nessuna idoneità dedotta.",
      promStatus: "not_measured",
      promReason: "TEST: questionario non somministrato nel caso simulato; acquisizione da concordare. Nessun punteggio o versione inventati.",
      irritability: "TEST: fastidio al cammino e a fine flessione, ridotto a riposo nel caso simulato. Sintesi descrittiva senza cut-off o prescrizioni automatiche.",
      observations: "TEST PLAYWRIGHT: tutti i valori di questa valutazione sono fittizi e servono soltanto a controllare la compilazione.",
    } },
    { title: "Obiettivi", values: {
      goal: "TEST: tornare a camminare per raggiungere il luogo di lavoro.",
      baselineGoal: "TEST: oggi 5 minuti con stampelle in casa; obiettivo riferito 20 minuti sul percorso abituale. Dati simulati, non criteri di progressione.",
      goalCheck: "TEST: diario della durata, osservazione del cammino e risposta individuale alla rivalutazione simulata.",
      availability: "TEST: lunedì, mercoledì e venerdì, 20 minuti disponibili; non è una dose prescritta.",
      equipment: "TEST: sedia stabile, tappetino e spazio domestico libero.",
      currentActivity: "TEST: brevi spostamenti domestici con stampelle; nessun altro esercizio strutturato nel caso simulato.",
      support: "TEST: autonomia negli spostamenti brevi; familiare disponibile per gli spostamenti esterni simulati.",
      understanding: "TEST: esecuzione dei compiti osservata nella simulazione e spiegazione ripetuta dal paziente fittizio; da ricontrollare.",
      goalContext: "mixed",
      demands: "TEST: lavoro d'ufficio e tragitto a piedi; possibilità di pause e adattamenti temporanei nel caso simulato. Nessuna attività sportiva attuale.",
      expectations: "TEST: timore del dolore e preferenza per istruzioni brevi, con verifica dell'esecuzione.",
      reviewPlan: "TEST: rivalutazione individuale concordata nella simulazione; rivedere sintomi, misure e obiettivo prima di qualsiasi proposta.",
    } },
  ];
}
