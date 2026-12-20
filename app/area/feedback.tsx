"use client";

import Link, { useLinkStatus } from "next/link";
import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";

function NavigationStatus() {
  const { pending } = useLinkStatus();
  return pending ? <span role="status" className="working">Apertura…</span> : null;
}

export default function AreaLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={("area-link " + (props.className ?? "")).trim()}>
    <span>{children}</span><NavigationStatus />
  </Link>;
}

export function Submit({ children, waiting, className = "button primary" }: {
  children: string; waiting: string; className?: string;
}) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} aria-busy={pending}>
    {pending ? <span role="status" className="working">{waiting}</span> : children}
  </button>;
}
