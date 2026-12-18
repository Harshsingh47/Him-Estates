import { prisma } from "../db/prisma.js";

export async function recordAuditLog({
  actorUserId = null,
  action,
  entityType,
  entityId = null,
  beforeJson = null,
  afterJson = null,
  req = null,
}) {
  try {
    const forwarded = req?.headers?.["x-forwarded-for"];
    const ipAddress =
      (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
      req?.ip ||
      null;
    const userAgent = req?.headers?.["user-agent"] || null;

    await prisma.auditLog.create({
      data: {
        actorUserId,
        action,
        entityType,
        entityId,
        beforeJson,
        afterJson,
        ipAddress,
        userAgent,
      },
    });
  } catch (err) {
    console.error("[AuditLog] Failed to record audit log:", err);
  }
}
