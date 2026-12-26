import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authConfig, sessionCookie } from "./config";
import { clinicMode, onlineDemo } from "./clinic";

export async function serverClient(writable = false, recovery = false) {
  const config = authConfig();
  if (!config) redirect("/area/accesso");
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: {
      ...sessionCookie(config.url, recovery),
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
  if (error || !user) redirect(onlineDemo() ? "/area/demo" : "/area/accesso");
  if (clinicMode()) {
    const membership = await db.from("practice_memberships").select("user_id")
      .eq("user_id",user.id).maybeSingle();
    if (membership.error) throw new Error("Impossibile verificare l’accesso alla clinica.");
    if (!membership.data) redirect("/area/accesso?sessione=chiusa");
  }
  return { db, user };
}
