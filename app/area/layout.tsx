import Link from "@/app/area/feedback";
import type { ReactNode } from "react";
import styles from "./area.module.css";
import { clinicMode } from "@/lib/auth/clinic";

export const metadata = { title: "Area riservata · RE.HAB", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AreaLayout({ children }: { children: ReactNode }) {
  return <main className={styles.area} data-sintesi={(await clinicMode()) || undefined}>
    <header className="topbar"><Link className="brand" href="/area">RE.HAB</Link>
      <span className="pill">Area riservata</span></header>
    <section className="panel">{children}</section>
  </main>;
}
