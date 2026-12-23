import { redirect } from "next/navigation";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; error?: string }>;
}) {
  const { code, error } = await searchParams;
  if (code) redirect("/area/recupero?code=" + encodeURIComponent(code));
  if (error) redirect("/area/recupero?error=1");
  redirect("/area");
}
