import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authConfig, sessionCookie, demoCookie, demoSession } from "./config";
import { clinicMode, onlineDemo } from "./clinic";

export async function serverClient(writable = false, recovery = false, startDemo = false) {
  const config = authConfig();
  if (!config) redirect("/area/accesso");
  const jar = await cookies();
  const demo = !recovery && (startDemo || demoSession(config.url, jar.getAll()));
  return createServerClient(config.url, config.key, {
    // Demo resources use separate RLS tables and RPCs. Auth stays on the same project.
    global: demo ? { fetch: (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input);
      if (!url.pathname.startsWith("/rest/v1/")) return fetch(input, init);
      url.pathname = url.pathname.replace(/^(\/rest\/v1\/(?:rpc\/)?)(\w+)$/, "$1d9_$2");
      const fields = url.searchParams.get("select");
      if (fields?.includes("practices!inner"))
        url.searchParams.set("select", fields.replace("practices!inner", "practices:d9_practices!inner"));
      return fetch(url, init);
    }} : undefined,
    cookieOptions: {
      ...(demo ? {name: demoCookie, secure: true} : sessionCookie(config.url, recovery)),
      httpOnly: true,
      sameSite: "lax",
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        // Il proxy gestisce i rinnovi durante la lettura delle pagine.
        if (writable)
          for (const { name, value, options } of values)
            jar.set(name, value, options);
      },
    },
  });
}

export async function requireUser() {
  const db = await serverClient();
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user) redirect((await onlineDemo()) ? "/area/demo" : "/area/accesso");
  if (await clinicMode()) {
    const membership = await db.from("practice_memberships").select("user_id")
      .eq("user_id",user.id).maybeSingle();
    if (membership.error) throw new Error("Impossibile verificare l’accesso alla clinica.");
    if (!membership.data) redirect("/area/accesso?sessione=chiusa");
  }
  return { db, user };
}
