import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok, fail } from "../http/response.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return ok(res, {
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[Healthcheck Error]", err);
    return fail(res, "DB_UNAVAILABLE", "Database connectivity check failed.", 503);
  }
});

export default router;
