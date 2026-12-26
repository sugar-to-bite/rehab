import type { CSSProperties } from "react";
import brands from "@/lib/clinic-brands.json";
import s from "./clinic-brand.module.css";

export type ClinicIdentity = { name: string; slug: string };

function palette(slug: string) {
  return Object.hasOwn(brands,slug) ? brands[slug as keyof typeof brands] : brands.default;
}

export function clinicStyle(slug: string) {
  const b = palette(slug);
  return {
    "--ink": b.ink, "--teal": b.action, "--mint": b.tint,
    "--clinic-accent": b.accent, color: b.ink,
  } as CSSProperties;
}

export function ClinicBrand({clinic, heading=false}: {clinic: ClinicIdentity; heading?: boolean}) {
  const b = palette(clinic.slug);
  const Tag = heading ? "h1" : "div";
  return <Tag className={s.brand} data-clinic={clinic.slug}>
    <svg aria-hidden="true" width={heading ? 52 : 38} height={heading ? 52 : 38} viewBox="0 0 48 48">
      <rect width="48" height="48" rx="11" fill={b.ink}/>
      <path d={b.mark} fill={b.accent}/>
      {b.detail && <path d={b.detail} fill="white"/>}
    </svg>
    {clinic.name}
  </Tag>;
}

export function ClinicAccessPanel({clinic, children}: {clinic: ClinicIdentity; children: React.ReactNode}) {
  return <div className={s.access} style={clinicStyle(clinic.slug)}>
    <ClinicBrand clinic={clinic} heading/>
    {children}
    <small>Powered by <b>RE.HAB</b></small>
  </div>;
}
