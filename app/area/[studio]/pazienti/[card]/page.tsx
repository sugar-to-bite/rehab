import { requireUser } from "@/lib/auth/server";
import { notFound } from "next/navigation";
import Link from "@/app/area/feedback";
import { Workspace } from "../../../plans/workspace";
import { Assignments } from "../../assignments";
import { RefreshAssignments } from "../../patient-navigation";
import { clinicMode } from "@/lib/auth/clinic";
import type { ComponentProps } from "react";
export default async function Page({
  params,
}: {
  params: Promise<{ studio: string; card: string }>;
}) {
  const { studio, card } = await params;
  const { db, user } = await requireUser();
  const { data } = await db
    .from("patient_cards")
    .select("id,full_name,email,patient_id,archived")
    .eq("practice_id", studio)
    .eq("id", card)
    .eq("therapist_id", user.id)
    .maybeSingle();
  if (!data && clinicMode()) {
    const { data: result, error } = await db.rpc("clinic_review", { studio, card });
    const review = result as Pick<ComponentProps<typeof Workspace>,
      "patient" | "plans" | "assessments" | "records"> | null;
    if (error || !review) notFound();
    return <>
      <Link href={"/area/" + studio}>← Pazienti</Link>
      <h1>{review.patient.full_name}</h1>
      <small>Scheda {review.patient.id.slice(0, 8)}</small>
      <Workspace {...review} studio={studio} list={[]} catalog={null} userScope={user.id} readOnly clinic />
    </>;
  }
  if (!data) notFound();
  const [list, assessments, records, plans, catalog] = await Promise.all([
    db
      .from("exercises")
      .select("*")
      .eq("practice_id", studio)
      .order("name")
      .throwOnError(),
    db
      .from("clinical_assessments")
      .select("*")
      .eq("card_id", card)
      .order("recorded_at", { ascending: false })
      .throwOnError(),
    db.rpc("sessions",{studio,card}),
    db.rpc("read_plans", { studio, card }).throwOnError(),
    db.rpc("personal_templates",{studio,operation:"list",body:{card}}),
  ]);
  return (
    <>
      <Link href={"/area/" + studio + (clinicMode() ? "?vista=pazienti" : "")}>← Pazienti</Link>
      {clinicMode() && <Link href={"/area/" + studio}>Attività</Link>}
      <h1>{data.full_name}</h1>
      <small>Scheda {data.id.slice(0, 8)}</small>
      {clinicMode() && <RefreshAssignments/>}
      {clinicMode() && <Assignments studio={studio} card={card} />}
      <Workspace
        clinic={clinicMode()}
        readOnly={clinicMode() && data.archived}
        studio={studio}
        patient={data}
        list={list.data}
        assessments={assessments.data}
        plans={plans.data}
        catalog={catalog.error ? null : catalog.data}
        records={records.error ? null : records.data}
        clinicianName={typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "Fisioterapista connesso"}
        userScope={user.id}
      />
    </>
  );
}
