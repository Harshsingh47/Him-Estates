import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok, created } from "../http/response.js";
import { AppError } from "../http/errorHandler.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { requireAuth } from "../middleware/auth.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from "../validators/auth.js";
import {
  hashPassword,
  verifyPassword,
  generateRandomToken,
  hashToken,
} from "../auth/password.js";
import {
  createUserSession,
  resolveSessionUser,
  revokeCurrentSession,
} from "../auth/session.js";
import { issueMobileOtp, verifyMobileOtp } from "../auth/otpService.js";
import { sendTransactionalEmail } from "../mail/mailService.js";
import { recordAuditLog } from "../security/auditLog.js";

const router = Router();

async function createAndSendEmailVerification(user) {
  const rawToken = generateRandomToken(24);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.verificationToken.updateMany({
    where: { userId: user.id, type: "EMAIL_VERIFY", consumedAt: null },
    data: { consumedAt: new Date() },
  });

  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      type: "EMAIL_VERIFY",
      target: user.email,
      tokenHash,
      expiresAt,
    },
  });

  const appUrl = process.env.PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${appUrl}/verify-email?token=${rawToken}`;

  await sendTransactionalEmail({
    to: user.email,
    subject: "Verify your HimEstates email address",
    text: `Welcome to HimEstates. Verify your email address by visiting: ${verifyUrl}`,
    html: `<p>Welcome to HimEstates.</p><p><a href="${verifyUrl}">Verify Email Address</a></p>`,
  });

  return process.env.NODE_ENV !== "production" ? rawToken : undefined;
}

router.post("/register", rateLimit({ bucket: "auth-register", limit: 15 }), async (req, res) => {
  const parsed = registerSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email: parsed.email } });
  if (existing) {
    throw new AppError("CONFLICT", "An account with this email already exists.", 409);
  }

  if (parsed.phone) {
    const phoneTaken = await prisma.user.findUnique({ where: { phone: parsed.phone } });
    if (phoneTaken) {
      throw new AppError("CONFLICT", "An account with this mobile number already exists.", 409);
    }
  }

  const passwordHash = await hashPassword(parsed.password);
  const rawVerifyToken = generateRandomToken(24);
  const verifyTokenHash = hashToken(rawVerifyToken);
  const verifyExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        email: parsed.email,
        phone: parsed.phone || null,
        passwordHash,
        role: parsed.role,
        status: "ACTIVE",
        profile: { create: { fullName: parsed.fullName } },
        agentProfile:
          parsed.role === "AGENT"
            ? {
                create: {
                  agencyName: parsed.companyName || `${parsed.fullName} Advisory`,
                  operatingDistricts: ["Solan", "Shimla"],
                },
              }
            : undefined,
        builderProfile:
          parsed.role === "BUILDER"
            ? {
                create: {
                  companyName: parsed.companyName || `${parsed.fullName} Developers`,
                  operatingStates: ["Himachal Pradesh"],
                },
              }
            : undefined,
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        profile: { select: { fullName: true } },
      },
    });

    await tx.verificationToken.create({
      data: {
        userId: createdUser.id,
        type: "EMAIL_VERIFY",
        target: createdUser.email,
        tokenHash: verifyTokenHash,
        expiresAt: verifyExpiresAt,
      },
    });

    return createdUser;
  });

  const appUrl = process.env.PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${appUrl}/verify-email?token=${rawVerifyToken}`;
  await sendTransactionalEmail({
    to: user.email,
    subject: "Verify your HimEstates email address",
    text: `Welcome to HimEstates. Verify your email address by visiting: ${verifyUrl}`,
    html: `<p>Welcome to HimEstates.</p><p><a href="${verifyUrl}">Verify Email Address</a></p>`,
  });
  const devVerificationToken = process.env.NODE_ENV !== "production" ? rawVerifyToken : undefined;
  await createUserSession(user.id, req, res);
  await recordAuditLog({
    actorUserId: user.id,
    action: "USER_REGISTERED",
    entityType: "User",
    entityId: user.id,
    afterJson: { role: user.role },
    req,
  });

  return created(res, {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.profile?.fullName || parsed.fullName,
    devVerificationToken,
  });
});

router.post("/login", rateLimit({ bucket: "auth-login", limit: 20 }), async (req, res) => {
  const parsed = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { email: parsed.email },
    include: { profile: true },
  });

  if (!user || !(await verifyPassword(parsed.password, user.passwordHash))) {
    throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  if (user.status === "SUSPENDED" || user.status === "DEACTIVATED") {
    throw new AppError("ACCOUNT_DISABLED", "This account is currently inactive.", 403);
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createUserSession(user.id, req, res);
  await recordAuditLog({
    actorUserId: user.id,
    action: "USER_LOGIN",
    entityType: "User",
    entityId: user.id,
    req,
  });

  return ok(res, {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.profile?.fullName || null,
  });
});

router.post("/logout", async (req, res) => {
  await revokeCurrentSession(req, res);
  return ok(res, { loggedOut: true });
});

router.get("/me", async (req, res) => {
  const user = await resolveSessionUser(req);
  if (!user) return ok(res, { user: null });

  return ok(res, {
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      emailVerifiedAt: user.emailVerifiedAt,
      phoneVerifiedAt: user.phoneVerifiedAt,
      profile: user.profile,
      agentProfile: user.agentProfile,
      builderProfile: user.builderProfile,
    },
  });
});

router.post(
  "/forgot-password",
  rateLimit({ bucket: "auth-forgot", limit: 10 }),
  async (req, res) => {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });

    let devResetToken;
    if (user && user.status !== "DEACTIVATED" && user.status !== "SUSPENDED") {
      const rawToken = generateRandomToken(24);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await prisma.verificationToken.updateMany({
        where: { userId: user.id, type: "PASSWORD_RESET", consumedAt: null },
        data: { consumedAt: new Date() },
      });

      await prisma.verificationToken.create({
        data: {
          userId: user.id,
          type: "PASSWORD_RESET",
          target: user.email,
          tokenHash,
          expiresAt,
        },
      });

      const appUrl = process.env.PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

      await sendTransactionalEmail({
        to: user.email,
        subject: "Reset your HimEstates password",
        text: `Reset your HimEstates password using this link (valid for 30 minutes): ${resetUrl}`,
        html: `<p>Reset your HimEstates password (valid for 30 minutes):</p><p><a href="${resetUrl}">Reset Password</a></p>`,
      });

      if (process.env.NODE_ENV !== "production") {
        devResetToken = rawToken;
      }
    }

    return ok(res, {
      message: "If an account exists for that email, a password reset link has been sent.",
      devResetToken,
    });
  }
);

router.post(
  "/reset-password",
  rateLimit({ bucket: "auth-reset", limit: 10 }),
  async (req, res) => {
    const { token, password } = resetPasswordSchema.parse(req.body);
    const tokenHash = hashToken(token);

    const record = await prisma.verificationToken.findFirst({
      where: { tokenHash, type: "PASSWORD_RESET", consumedAt: null },
    });

    if (!record || record.expiresAt < new Date()) {
      throw new AppError("INVALID_TOKEN", "This password reset link is invalid or has expired.", 400);
    }

    const passwordHash = await hashPassword(password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.verificationToken.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId: record.userId },
      }),
    ]);

    await recordAuditLog({
      actorUserId: record.userId,
      action: "PASSWORD_RESET",
      entityType: "User",
      entityId: record.userId,
      req,
    });

    return ok(res, { reset: true, message: "Password updated. You may now sign in." });
  }
);

router.post("/verify-email", async (req, res) => {
  const { token } = verifyEmailSchema.parse(req.body);
  const tokenHash = hashToken(token);

  const record = await prisma.verificationToken.findFirst({
    where: { tokenHash, type: "EMAIL_VERIFY", consumedAt: null },
  });

  if (!record || record.expiresAt < new Date()) {
    throw new AppError("INVALID_TOKEN", "Verification link is invalid or has expired.", 400);
  }

  await prisma.$transaction([
    prisma.verificationToken.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: record.userId },
      data: { emailVerifiedAt: new Date(), status: "ACTIVE" },
    }),
  ]);

  return ok(res, { verified: true, message: "Email address verified successfully." });
});

router.post(
  "/resend-verification",
  requireAuth,
  rateLimit({ bucket: "auth-resend-verify", limit: 5 }),
  async (req, res) => {
    if (req.user.emailVerifiedAt) {
      return ok(res, { alreadyVerified: true });
    }
    const devVerificationToken = await createAndSendEmailVerification(req.user);
    return ok(res, {
      sent: true,
      message: "Verification email dispatched.",
      devVerificationToken,
    });
  }
);

router.post(
  "/otp/send",
  requireAuth,
  rateLimit({ bucket: "auth-otp-send", limit: 5 }),
  async (req, res) => {
    const { phone } = sendOtpSchema.parse(req.body);
    const result = await issueMobileOtp(req.user.id, phone);
    return ok(res, result);
  }
);

router.post(
  "/otp/verify",
  requireAuth,
  rateLimit({ bucket: "auth-otp-verify", limit: 10 }),
  async (req, res) => {
    const { phone, otp } = verifyOtpSchema.parse(req.body);
    const result = await verifyMobileOtp(req.user.id, phone, otp);
    await recordAuditLog({
      actorUserId: req.user.id,
      action: "MOBILE_OTP_VERIFIED",
      entityType: "User",
      entityId: req.user.id,
      req,
    });
    return ok(res, result);
  }
);

export default router;
