import { createHmac } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { authConfig, demoProject } from "@/lib/auth/config";
import { serverClient } from "@/lib/auth/server";
import { ProfileButton } from "./profile-button";
import styles from "./profiles.module.css";

function profiles(count: number) {
  return [
    ["admin", "Amministratore"], ["segreteria", "Segreteria"],
    ...Array.from({ length: count }, (_, i) => ["fisio" + (i+1), "Fisioterapista " + (i+1)]),
    ...Array.from({ length: 15 }, (_, i) => [
      "paziente" + (i+1),
      `Paziente ${i+1} · ${i < count+5 ? "in cura" : i < 10 ? "dimesso" : "in attesa"}`,
    ]),
  ];
}

const clinics = [
  { slug: "aurora", name: "Aurora", users: profiles(3) },
  { slug: "bosco", name: "Bosco", users: profiles(2) },
];

async function enter(form: FormData) {
  "use server";
  if (authConfig()?.url !== demoProject) notFound();
  const code = process.env.REHAB_DEMO_SECRET ?? "";
  const profile = String(form.get("profile"));
  const failed = "/area/demo?errore=1";
  if (!/^[\w-]{24}$/.test(code) ||
      !clinics.some(c => c.users.some(([id]) => profile === c.slug + ":" + id))) redirect(failed);
  const derive = (field: string) => createHmac("sha256", code).update(field + ":" + profile).digest("hex");
  const id = derive("id").slice(0, 32).replace(/^(........)(....)(....)(....)(.*)$/, "$1-$2-$3-$4-$5");
  const db = await serverClient(true);
  const {error} = await db.auth.signInWithPassword({
    email: id + "@auth.example.test", password: derive("password"),
  });
  if (error) redirect(failed);
  redirect("/area");
}

export default async function Demo({searchParams}: {searchParams: Promise<{errore?: string}>}) {
  if (authConfig()?.url !== demoProject) notFound();
  return <>
    <h1>Prova RE.HAB</h1>
    <p>Seleziona un profilo per entrare. La demo è pubblica e le modifiche sono condivise. Usa solo dati fittizi.</p>
    {(await searchParams).errore && <p role="alert">Accesso non riuscito. Riprova tra poco.</p>}
    <form action={enter} className={styles.profiles}>
      {clinics.map(({slug, name, users}) => (
        <div key={slug} role="group" aria-labelledby={slug}>
          <h2 id={slug}>{name}</h2>
          {users.map(([id, label]) => (
            <ProfileButton key={id} clinic={name} value={slug + ":" + id} label={label} />
          ))}
        </div>
      ))}
    </form>
  </>;
}
