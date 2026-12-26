import { createHmac } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { authConfig, demoProject } from "@/lib/auth/config";
import { serverClient } from "@/lib/auth/server";
import { Submit } from "../feedback";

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
  const code = String(form.get("code") ?? "").trim();
  const profile = String(form.get("profile"));
  const failed = "/area/demo?errore=1";
  if (!/^[\w-]{24}$/.test(code) ||
      !clinics.some(c => c.users.some(([id]) => profile === c.slug + ":" + id))) redirect(failed);
  const derive = (field: string) => createHmac("sha256", code).update(field + ":" + profile).digest("hex");
  const id = derive("id").slice(0, 32).replace(/^(........)(....)(....)(....)(.*)$/, "$1-$2-$3-$4-$5");
  const db = await serverClient(true, false, true);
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
    <p>Scegli un profilo per esplorare la clinica. Le modifiche sono condivise con gli altri tester. Usa solo dati fittizi.</p>
    <form action={enter}>
      <label className="field">Clinica e profilo
        <select name="profile" required defaultValue="">
          <option value="" disabled>Scegli un profilo</option>
          {clinics.map(c => <optgroup key={c.slug} label={"Clinica " + c.name}>
            {c.users.map(([id, label]) => <option key={id} value={c.slug + ":" + id}>{c.name} · {label}</option>)}
          </optgroup>)}
        </select>
      </label>
      <label className="field">Codice demo
        <input type="password" name="code" autoComplete="current-password" required />
      </label>
      {(await searchParams).errore && <p role="alert">Accesso non riuscito. Verifica il codice e riprova.</p>}
      <Submit waiting="Accesso…">Accedi alla demo</Submit>
    </form>
  </>;
}
