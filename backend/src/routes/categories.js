import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok } from "../http/response.js";

const router = Router();

router.get("/", async (_req, res) => {
  const categories = await prisma.propertyCategory.findMany({
    where: { isActive: true },
    include: {
      subcategories: {
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
        select: { id: true, name: true, slug: true },
      },
      _count: {
        select: {
          properties: { where: { status: "APPROVED", isPublished: true } },
        },
      },
    },
    orderBy: { displayOrder: "asc" },
  });

  return ok(
    res,
    categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      iconName: cat.iconName,
      subcategories: cat.subcategories,
      publishedCount: cat._count.properties,
    }))
  );
});

export default router;
