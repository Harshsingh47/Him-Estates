import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { ok } from "../http/response.js";
import { requireRoles } from "../middleware/auth.js";

const router = Router();

const agentSchema = z.object({
  agencyName: z.string().trim().min(2).max(120),
  reraNumber: z.string().trim().max(80).optional().nullable(),
  experienceYears: z.coerce.number().int().min(0).max(70).optional().nullable(),
  operatingDistricts: z.array(z.string().trim().min(1)).max(20).optional(),
  officeAddress: z.string().trim().max(250).optional().nullable(),
});

router.get("/me", requireRoles(["AGENT", "SUPER_ADMIN"]), async (req, res) => {
  const profile = await prisma.agentProfile.findUnique({ where: { userId: req.user.id } });
  return ok(res, profile);
});

router.put("/me", requireRoles(["AGENT", "SUPER_ADMIN"]), async (req, res) => {
  const parsed = agentSchema.parse(req.body);
  const profile = await prisma.agentProfile.upsert({
    where: { userId: req.user.id },
    update: parsed,
    create: {
      userId: req.user.id,
      agencyName: parsed.agencyName,
      reraNumber: parsed.reraNumber || null,
      experienceYears: parsed.experienceYears ?? null,
      operatingDistricts: parsed.operatingDistricts || [],
      officeAddress: parsed.officeAddress || null,
    },
  });
  return ok(res, profile);
});

export default router;
