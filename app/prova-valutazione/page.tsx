import { notFound } from "next/navigation";
import { Workspace } from "../area/plans/workspace";
import styles from "../area/area.module.css";
import { PatientNavigationProvider } from "../area/[studio]/patient-navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Prova valutazione meniscale · RE.HAB", robots: { index: false, follow: false } };

// Anteprima locale con sole fixture: non accede ad Auth, database o dati di pazienti.
export default function AssessmentPreview() {
  if (process.env.NODE_ENV !== "development" || process.env.REHAB_ASSESSMENT_PREVIEW !== "1") notFound();
  return <main className={styles.area}>
    <header className="topbar"><span className="brand">RE.HAB</span><span className="pill">Prova locale · dati fittizi</span></header>
    <PatientNavigationProvider><section className="panel">
      <p className="eyebrow">Area fisioterapista · Clinica di esempio</p>
      <p>Pazienti → Scheda paziente → Valutazioni</p>
      <h1>Andrea Esempio</h1>
      <small>Scheda fittizia · anteprima dell’interfaccia integrata</small>
      <Workspace studio="preview-clinic" patient={{ id: "preview-patient", full_name: "Andrea Esempio", email: "", patient_id: null, archived: false }} clinicianName="Dott.ssa Elena Esempio" userScope="preview-therapist" list={[]} plans={[]} assessments={[]} records={[]} catalog={null} assessmentPreview />
    </section></PatientNavigationProvider>
  </main>;
}
