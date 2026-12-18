import { fail } from "../http/response.js";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Defense-in-depth origin check for browser state-changing requests.
 * Allows server-to-server / curl calls without an Origin header, and enforces
 * allowedOrigins whenever an Origin header is supplied.
 */
export function originGuard(allowedOrigins = []) {
  const normalized = new Set(
    allowedOrigins.map((o) => String(o || "").trim().replace(/\/+$/, "")).filter(Boolean)
  );

  return (req, res, next) => {
    if (!MUTATING_METHODS.has(req.method)) return next();

    // Webhooks arrive from external Meta servers without browser origin checks
    if (req.path.startsWith("/api/whatsapp/webhook")) return next();

    const origin = req.headers.origin;
    if (!origin) return next();

    const cleanOrigin = String(origin).trim().replace(/\/+$/, "");
    if (normalized.has(cleanOrigin)) return next();

    // Also allow same-origin Vercel deployment preview URLs for this account when configured
    if (
      process.env.NODE_ENV === "production" &&
      cleanOrigin.startsWith("https://him-estates") &&
      cleanOrigin.endsWith(".vercel.app")
    ) {
      return next();
    }

    return fail(res, "FORBIDDEN_ORIGIN", "Cross-origin mutating request rejected.", 403);
  };
}
