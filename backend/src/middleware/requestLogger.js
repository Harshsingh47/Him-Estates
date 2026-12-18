import crypto from "node:crypto";
import { recordRequestMetric } from "../observability/metrics.js";

export function requestLogger(req, res, next) {
  const requestId = req.headers["x-request-id"] || crypto.randomUUID();
  req.requestId = String(requestId);
  res.setHeader("X-Request-Id", req.requestId);

  const startedAt = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    recordRequestMetric({
      status: res.statusCode,
      durationMs,
      method: req.method,
      path: req.originalUrl || req.url,
      requestId: req.requestId,
    });

    if (process.env.NODE_ENV !== "test") {
      const logEntry = {
        level: res.statusCode >= 500 ? "error" : durationMs > 1000 ? "warn" : "info",
        timestamp: new Date().toISOString(),
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl || req.url,
        status: res.statusCode,
        durationMs,
        userId: req.user?.id || null,
      };
      console.log(JSON.stringify(logEntry));
    }
  });

  next();
}
