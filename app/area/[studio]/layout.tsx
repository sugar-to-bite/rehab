import type { ReactNode } from "react";
import { PatientNavigationProvider } from "./patient-navigation";

export default function StudioLayout({children}:{children:ReactNode}) {
  return <PatientNavigationProvider>{children}</PatientNavigationProvider>;
}
