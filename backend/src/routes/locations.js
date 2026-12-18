import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok } from "../http/response.js";

const router = Router();

router.get("/", async (req, res) => {
  const { level, parentId, featured } = req.query;
  const where = { isActive: true };
  if (typeof level === "string" && level) where.level = level;
  if (typeof parentId === "string" && parentId) where.parentId = parentId;
  if (featured === "true") where.isFeatured = true;

  const locations = await prisma.location.findMany({
    where,
    select: {
      id: true,
      name: true,
      slug: true,
      level: true,
      parentId: true,
      stateCode: true,
      elevation: true,
      subtitle: true,
      isFeatured: true,
      children: {
        where: { isActive: true },
        select: { id: true, name: true, slug: true, level: true },
        orderBy: { displayOrder: "asc" },
      },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return ok(res, locations);
});

export default router;
