import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { ok, created } from "../http/response.js";
import { AppError } from "../http/errorHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { toPublicPropertyDto } from "../repositories/propertyRepository.js";

const router = Router();
const favSchema = z.object({ propertyId: z.string().trim().min(1) });

router.get("/", requireAuth, async (req, res) => {
  const rows = await prisma.favourite.findMany({
    where: { userId: req.user.id },
    include: {
      property: {
        include: {
          category: { select: { id: true, name: true, slug: true } },
          subcategory: { select: { id: true, name: true, slug: true } },
          images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
          videos: { take: 1 },
          amenities: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return ok(
    res,
    rows
      .filter((r) => r.property.status === "APPROVED" && r.property.isPublished)
      .map((r) => toPublicPropertyDto(r.property))
  );
});

router.post("/", requireAuth, async (req, res) => {
  const { propertyId } = favSchema.parse(req.body);
  const property = await prisma.property.findFirst({
    where: { id: propertyId, status: "APPROVED", isPublished: true },
    select: { id: true },
  });
  if (!property) throw new AppError("NOT_FOUND", "Property not found.", 404);

  const fav = await prisma.favourite.upsert({
    where: { userId_propertyId: { userId: req.user.id, propertyId: property.id } },
    update: {},
    create: { userId: req.user.id, propertyId: property.id },
  });

  return created(res, { id: fav.id, propertyId: fav.propertyId });
});

router.delete("/:propertyId", requireAuth, async (req, res) => {
  await prisma.favourite.deleteMany({
    where: { userId: req.user.id, propertyId: req.params.propertyId },
  });
  return ok(res, { removed: true, propertyId: req.params.propertyId });
});

export default router;
