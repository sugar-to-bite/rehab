import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./area.module.css";

export const metadata = { title: "Area riservata · RE.HAB", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function AreaLayout({ children }: { children: ReactNode }) {
  return <main className={styles.area}>
    <header className="topbar"><Link className="brand" href="/">RE.HAB</Link>
      <span className="pill">Area riservata</span></header>
    <section className="panel">{children}</section>
    <Link className="button ghost" href="/demo/menisco">Apri la demo con dati fittizi</Link>
  </main>;
}
