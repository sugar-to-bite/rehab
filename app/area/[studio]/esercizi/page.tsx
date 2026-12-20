import Link from "@/app/area/feedback";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { Library } from "../../plans/library";
export default async function Page({
  params,
}: {
  params: Promise<{ studio: string }>;
}) {
  const { studio } = await params;
  const { db, user } = await requireUser();
  const { data } = await db
    .from("practice_memberships")
    .select("role")
    .eq("practice_id", studio)
    .eq("user_id", user.id)
    .maybeSingle();
  if (data?.role !== "therapist") notFound();
  const list = await db
    .from("exercises")
    .select("*")
    .eq("practice_id", studio)
    .order("name")
    .throwOnError();
  return (
    <>
      <Link href={"/area/" + studio}>← Studio</Link>
      <Library studio={studio} list={list.data} />
    </>
  );
}
