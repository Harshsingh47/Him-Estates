import bcrypt from "bcryptjs";
import crypto from "node:crypto";

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, 10);
}

export async function verifyPassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashToken(token) {
  const secret = process.env.AUTH_SECRET || "himestates-fallback-dev-secret";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}
