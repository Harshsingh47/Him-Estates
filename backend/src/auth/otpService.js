import crypto from "node:crypto";
import { prisma } from "../db/prisma.js";
import { hashToken } from "./password.js";
import { AppError } from "../http/errorHandler.js";

function getOtpExpiryMs() {
  const sec = Number(process.env.OTP_EXPIRY_SECONDS);
  return (Number.isFinite(sec) && sec > 0 ? sec : 300) * 1000;
}

export async function issueMobileOtp(userId, phone) {
  const sanitized = String(phone).replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(sanitized)) {
    throw new AppError("VALIDATION_ERROR", "Enter a valid 10-digit Indian mobile number.", 400);
  }

  const otp = String(crypto.randomInt(100000, 999999));
  const tokenHash = hashToken(`otp:${userId}:${sanitized}:${otp}`);
  const expiresAt = new Date(Date.now() + getOtpExpiryMs());

  // Invalidate previous unconsumed mobile OTPs for this user
  await prisma.verificationToken.updateMany({
    where: { userId, type: "MOBILE_OTP", consumedAt: null },
    data: { consumedAt: new Date() },
  });

  await prisma.verificationToken.create({
    data: {
      userId,
      type: "MOBILE_OTP",
      target: sanitized,
      tokenHash,
      expiresAt,
    },
  });

  const provider = process.env.OTP_PROVIDER || "console";
  if (provider === "console") {
    console.info(`\n[HimEstates Mobile OTP] Phone: ${sanitized} | Code: ${otp}\n`);
  }

  return {
    phone: sanitized,
    expiresInSeconds: Math.round(getOtpExpiryMs() / 1000),
    devOtpPreview: process.env.NODE_ENV !== "production" ? otp : undefined,
  };
}

export async function verifyMobileOtp(userId, phone, otp) {
  const sanitized = String(phone).replace(/\D/g, "").slice(-10);
  const tokenHash = hashToken(`otp:${userId}:${sanitized}:${otp.trim()}`);

  const record = await prisma.verificationToken.findFirst({
    where: {
      userId,
      type: "MOBILE_OTP",
      target: sanitized,
      tokenHash,
      consumedAt: null,
    },
  });

  if (!record || record.expiresAt < new Date()) {
    throw new AppError("INVALID_OTP", "Invalid or expired OTP code.", 400);
  }

  await prisma.$transaction([
    prisma.verificationToken.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: userId },
      data: { phone: sanitized, phoneVerifiedAt: new Date() },
    }),
  ]);

  return { phone: sanitized, verified: true };
}
