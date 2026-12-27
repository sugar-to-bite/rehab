// Dati tecnici fittizi: non sono un protocollo o una prescrizione clinica.
export const planCase = {
  patient: { name: "Andrea Test Playwright", email: "andrea.piano.playwright@example.test" },
  objective: "TEST Playwright · compilazione piano paziente v1",
  phase: "Prova tecnica · dati fittizi",
  restrictions: "SOLO TEST LOCALE. Dosi e calendario fittizi, non usare per il trattamento.",
  weeks: 2,
  exercises: [
    {
      name: "TEST Playwright · movimento A",
      instructions: "Segnaposto per verificare la compilazione. Nessuna indicazione terapeutica.",
      sets: 2, reps: 8, seconds: 0, rest: 30,
      load: "Carico fittizio A",
      notes: "Dato simulato per il test delle ripetizioni.",
      days: [0, 2, 4, 7, 9, 11],
    },
    {
      name: "TEST Playwright · movimento B",
      instructions: "Segnaposto per verificare durata e calendario. Nessuna indicazione terapeutica.",
      sets: 1, reps: 0, seconds: 20, rest: 40,
      load: "Carico fittizio B",
      notes: "Dato simulato per il test della durata.",
      days: [1, 3, 8, 10],
    },
  ],
};
