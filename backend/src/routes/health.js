import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok, fail } from "../http/response.js";
import { getRuntimeMetrics } from "../observability/metrics.js";

const router = Router();

router.get("/", async (_req, res) => {
  const dbStart = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - dbStart;
    const runtime = getRuntimeMetrics();
    return ok(res, {
      status: "healthy",
      database: "connected",
      dbLatencyMs,
      uptimeSeconds: runtime.uptimeSeconds,
      memoryRssMb: runtime.memoryRssMb,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[Healthcheck Error]", err?.message || err);
    return fail(res, "DB_UNAVAILABLE", "Database connectivity check failed.", 503);
  }
});

export default router;
