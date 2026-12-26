import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig, sessionCookie, demoCookie, demoSession } from "./lib/auth/config";

export const config = { matcher: ["/area/:path*"] };

export async function proxy(request: NextRequest) {
  const settings = authConfig();
  let response = NextResponse.next({ request });
  if (settings) {
    const db = createServerClient(settings.url, settings.key, {
      cookieOptions: { ...(demoSession(settings.url, request.cookies.getAll()) ? {name: demoCookie, secure: true} : sessionCookie(settings.url)), httpOnly: true, sameSite: "lax" },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values, headers) {
          for (const { name, value } of values) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of values) response.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
        }
      }
    });
    await db.auth.getUser();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
