import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok } from "../http/response.js";
import { AppError } from "../http/errorHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { updateProfileSchema, changePasswordSchema } from "../validators/auth.js";
import { verifyPassword, hashPassword, hashToken } from "../auth/password.js";
import { SESSION_COOKIE_NAME } from "../auth/session.js";
import { recordAuditLog } from "../security/auditLog.js";

const router = Router();

router.get("/profile", requireAuth, async (req, res) => {
  return ok(res, {
    id: req.user.id,
    email: req.user.email,
    phone: req.user.phone,
    role: req.user.role,
    status: req.user.status,
    emailVerifiedAt: req.user.emailVerifiedAt,
    phoneVerifiedAt: req.user.phoneVerifiedAt,
    profile: req.user.profile,
    agentProfile: req.user.agentProfile,
    builderProfile: req.user.builderProfile,
  });
});

router.patch("/profile", requireAuth, async (req, res) => {
  const parsed = updateProfileSchema.parse(req.body);
  const updated = await prisma.userProfile.upsert({
    where: { userId: req.user.id },
    update: parsed,
    create: {
      userId: req.user.id,
      fullName: parsed.fullName || req.user.email,
      ...parsed,
    },
  });
  return ok(res, updated);
});

router.patch("/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new AppError("INVALID_PASSWORD", "Current password is incorrect.", 400);
  }

  const passwordHash = await hashPassword(newPassword);
  const currentRawToken = req.cookies?.[SESSION_COOKIE_NAME];
  const currentTokenHash = currentRawToken ? hashToken(currentRawToken) : null;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash },
    }),
    prisma.session.deleteMany({
      where: {
        userId: req.user.id,
        ...(currentTokenHash ? { tokenHash: { not: currentTokenHash } } : {}),
      },
    }),
  ]);

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "PASSWORD_CHANGED",
    entityType: "User",
    entityId: req.user.id,
    req,
  });

  return ok(res, { updated: true, message: "Password changed successfully." });
});

router.get("/notifications", requireAuth, async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return ok(res, notifications);
});

router.patch("/notifications", requireAuth, async (req, res) => {
  const id = req.body?.id;
  if (id) {
    await prisma.notification.updateMany({
      where: { id, userId: req.user.id },
      data: { isRead: true, readAt: new Date() },
    });
  } else {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }
  return ok(res, { markedRead: true });
});

export default router;
