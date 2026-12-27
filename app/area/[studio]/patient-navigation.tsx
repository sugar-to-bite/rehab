"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

const initial = { query:"", status:"all", mine:false, historyCard:"" };
type Navigation = typeof initial;
const PatientNavigation = createContext<{
  state: Navigation;
  update: (changes:Partial<Navigation>)=>void;
} | null>(null);

export function PatientNavigationProvider({children}:{children:ReactNode}) {
  const [state,setState] = useState(initial);
  return <PatientNavigation.Provider value={{state,update:changes=>setState(old=>({...old,...changes}))}}>
    {children}
  </PatientNavigation.Provider>;
}

export function usePatientNavigation() {
  const context = useContext(PatientNavigation);
  if (!context) throw new Error("Navigazione pazienti non disponibile");
  return context;
}

// Permissions are enforced on the server. Refresh already rendered data after a handover.
export function RefreshAssignments() {
  const router = useRouter();
  useEffect(()=>{
    const refresh = () => { if (!document.hidden) router.refresh(); };
    const timer = window.setInterval(refresh,30000);
    window.addEventListener("focus",refresh);
    window.addEventListener("popstate",refresh);
    return ()=>{
      window.clearInterval(timer);
      window.removeEventListener("focus",refresh);
      window.removeEventListener("popstate",refresh);
    };
  },[router]);
  return null;
}
