import { AppError } from "../http/errorHandler.js";

const buckets = new Map();

export function rateLimit({ bucket = "default", limit = 60, windowMs = 60_000 } = {}) {
  return (req, res, next) => {
    const forwarded = req.headers["x-forwarded-for"];
    const ip =
      (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
      req.ip ||
      "local";
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    const existing = buckets.get(key) || [];
    const active = existing.filter((ts) => ts > windowStart);

    res.setHeader("X-RateLimit-Limit", String(limit));
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, limit - active.length)));

    if (active.length >= limit) {
      const oldestTs = active[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldestTs + windowMs - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return next(
        new AppError(
          "RATE_LIMITED",
          "Too many requests. Please wait a moment and try again.",
          429
        )
      );
    }

    active.push(now);
    buckets.set(key, active);
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, limit - active.length)));

    if (buckets.size > 5000) {
      for (const [k, timestamps] of buckets.entries()) {
        if (timestamps.every((t) => t <= windowStart)) {
          buckets.delete(k);
        }
      }
    }

    return next();
  };
}
