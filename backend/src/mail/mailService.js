/**
 * Email delivery abstraction for HimEstates.
 * Uses Resend HTTP API if configured, otherwise logs safely to server console in development.
 */
export async function sendTransactionalEmail({ to, subject, text, html }) {
  const provider = process.env.EMAIL_PROVIDER || "console";
  const from = process.env.EMAIL_FROM || "HimEstates <noreply@himestates.in>";

  if (provider === "resend" && process.env.RESEND_API_KEY) {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
    });
    if (!resp.ok) {
      console.error("[Mail] Resend API failed:", await resp.text());
    }
    return { delivered: resp.ok, provider: "resend" };
  }

  console.info(`\n[HimEstates Email (${provider})]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
  return { delivered: true, provider: "console" };
}
