import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { ok } from "../http/response.js";
import { requireRoles } from "../middleware/auth.js";

const router = Router();

const builderSchema = z.object({
  companyName: z.string().trim().min(2).max(140),
  registrationNumber: z.string().trim().max(80).optional().nullable(),
  websiteUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  establishedYear: z.coerce.number().int().min(1900).max(2030).optional().nullable(),
  operatingStates: z.array(z.string().trim().min(1)).max(30).optional(),
  headquartersAddress: z.string().trim().max(250).optional().nullable(),
  description: z.string().trim().max(1500).optional().nullable(),
});

router.get("/", async (_req, res) => {
  const builders = await prisma.builderProfile.findMany({
    select: {
      id: true,
      companyName: true,
      establishedYear: true,
      operatingStates: true,
      description: true,
      isVerified: true,
    },
    orderBy: [{ isVerified: "desc" }, { companyName: "asc" }],
  });
  return ok(res, builders);
});

router.get("/me", requireRoles(["BUILDER", "SUPER_ADMIN"]), async (req, res) => {
  const profile = await prisma.builderProfile.findUnique({ where: { userId: req.user.id } });
  return ok(res, profile);
});

router.put("/me", requireRoles(["BUILDER", "SUPER_ADMIN"]), async (req, res) => {
  const parsed = builderSchema.parse(req.body);
  const profile = await prisma.builderProfile.upsert({
    where: { userId: req.user.id },
    update: { ...parsed, websiteUrl: parsed.websiteUrl || null },
    create: {
      userId: req.user.id,
      companyName: parsed.companyName,
      registrationNumber: parsed.registrationNumber || null,
      websiteUrl: parsed.websiteUrl || null,
      establishedYear: parsed.establishedYear ?? null,
      operatingStates: parsed.operatingStates || ["Himachal Pradesh"],
      headquartersAddress: parsed.headquartersAddress || null,
      description: parsed.description || null,
    },
  });
  return ok(res, profile);
});

export default router;
