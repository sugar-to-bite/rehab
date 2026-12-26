export function sessionCookie(url: string, recovery = false) {
  if (url === demoProject && !recovery) return { name: "rehab-d9", secure: true };
  // Browsers share cookies across ports on 127.0.0.1.
  if (url === "http://127.0.0.1:58421")
    return { name: recovery ? "rehab-demo-recovery" : "rehab-demo-auth" };
  return recovery ? { name: "rehab-recovery" } : {};
}

export function authConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !key.startsWith("sb_publishable_")) return null;
  return { url, key };
}

export const demoProject = "https://nwqpbygbbldqzyxfaavf.supabase.co";
