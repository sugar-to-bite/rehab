import nodemailer from "nodemailer";

// MAIL-01: Supabase Auth sends the code. SMTP credentials stay in Supabase.
export function patientConfirmationAllowed(email: string) {
  if (process.env.REHAB_PATIENT_CONFIRMATIONS === "gmail" &&
      process.env.SUPABASE_URL?.startsWith("https://")) {
    return /^[\w.+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email);
  }
  return Boolean(mailSettings(email));
}

export function mailSettings(email: string) {
  if (!/^[\w.+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return null;
  const local = process.env.SUPABASE_URL === "http://127.0.0.1:56321";
  const preview = !local && process.env.VERCEL_ENV === "preview";
  const host = process.env.VERCEL_URL || "";
  const origin = preview
    ? (/^[a-z0-9-]+\.vercel\.app$/.test(host) ? "https://" + host : "")
    : process.env.REHAB_APP_URL || (local ? "http://localhost:3000" : "");
  if (local) return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
    ? { origin, local: true as const } : null;
  const key = process.env.RESEND_API_KEY;
  const recipient = process.env.REHAB_TEST_EMAIL?.trim().toLowerCase();
  if (!key || email.toLowerCase() !== recipient ||
      !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/.test(origin) ||
      !process.env.SUPABASE_URL?.startsWith("https://")) return null;
  return { origin, local: false as const, key };
}

export async function mail(email: string, token: string) {
  const config = mailSettings(email);
  if (!config) throw new Error("Posta non configurata");
  const subject = "RE.HAB · Invito come fisioterapista";
  const text = "Accedi con questo indirizzo email per entrare nello studio. Il link è personale e valido per 48 ore.\n\n" +
    config.origin + "/area/professionista#" + token;
  if (config.local) {
    const response = await fetch("http://127.0.0.1:56324/api/v1/send", {
      method: "POST", headers: { "Content-Type": "application/json" },
      redirect: "error", signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ From: { Email: "studio@example.test", Name: "RE.HAB" },
        To: [{ Email: email }], Subject: subject, Text: text }),
    });
    if (!response.ok) throw new Error("Invio non riuscito");
    return;
  }
  const smtp = nodemailer.createTransport({
    host: "smtp.resend.com", port: 465, secure: true,
    auth: { user: "resend", pass: config.key },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  await smtp.sendMail({ from: "RE.HAB <onboarding@resend.dev>", to: email, subject, text });
}
