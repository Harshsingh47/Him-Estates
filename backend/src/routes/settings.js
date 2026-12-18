import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok } from "../http/response.js";
import { requireSuperAdmin } from "../middleware/auth.js";
import { getPublicWebsiteSettings } from "../repositories/settingsRepository.js";
import { websiteSettingsUpdateSchema } from "../validators/admin.js";
import { recordAuditLog } from "../security/auditLog.js";

const router = Router();

router.get("/", async (_req, res) => {
  const settings = await getPublicWebsiteSettings();
  res.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  return ok(res, settings);
});

router.put("/", requireSuperAdmin, async (req, res) => {
  const parsed = websiteSettingsUpdateSchema.parse(req.body);
  const existing = await prisma.websiteSettings.findUnique({ where: { id: "default" } });

  const updated = await prisma.websiteSettings.upsert({
    where: { id: "default" },
    update: { ...parsed, updatedById: req.user.id },
    create: { id: "default", ...parsed, updatedById: req.user.id },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "SETTINGS_UPDATED",
    entityType: "WebsiteSettings",
    entityId: "default",
    beforeJson: existing ? { whatsappNumber: existing.whatsappNumber } : null,
    afterJson: { whatsappNumber: updated.whatsappNumber },
    req,
  });

  return ok(res, updated);
});

export default router;
