import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { clinicMode } from "@/lib/auth/clinic";
import { ClinicBrand, clinicStyle } from "../../clinic-brand";
import Link from "../../feedback";
import { ContactPanel } from "./panel";
import s from "./contacts.module.css";

export default async function ContactsPage({params}:{params:Promise<{studio:string}>}) {
  const {studio}=await params;
  if (!(await clinicMode()) || !/^[a-f0-9-]{36}$/.test(studio)) notFound();
  const {db,user}=await requireUser();
  const {data:member}=await db.from("practice_memberships").select("is_admin,practices!inner(name,slug)")
    .eq("practice_id",studio).eq("user_id",user.id)
    .maybeSingle<{is_admin:boolean;practices:{name:string;slug:string}}>();
  if (!member) notFound();
  const {data}=await db.from("practice_contacts").select("address,phone,whatsapp,email,website,hours,revision")
    .eq("practice_id",studio).maybeSingle();
  return <article className={s.page} style={clinicStyle(member.practices.slug)}>
    <Link href={"/area/"+studio} className={s.back}>← Torna alla tua area</Link>
    <ClinicBrand clinic={member.practices}/>
    {data ? <ContactPanel studio={studio} contacts={data} admin={member.is_admin}/>
      : <p role="alert">Contatti non disponibili. Ricarica la pagina.</p>}
    <small>Powered by <b>RE.HAB</b></small>
  </article>;
}
