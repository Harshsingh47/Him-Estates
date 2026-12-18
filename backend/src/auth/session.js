import { prisma } from "../db/prisma.js";
import { generateRandomToken, hashToken } from "./password.js";

export const SESSION_COOKIE_NAME = "him_session";

function getSessionMaxAgeSeconds() {
  const raw = Number(process.env.AUTH_SESSION_MAX_AGE_SECONDS);
  return Number.isFinite(raw) && raw > 0 ? raw : 60 * 60 * 24 * 7;
}

export async function createUserSession(userId, req, res) {
  const rawToken = generateRandomToken(32);
  const tokenHash = hashToken(rawToken);
  const maxAgeSec = getSessionMaxAgeSeconds();
  const expiresAt = new Date(Date.now() + maxAgeSec * 1000);

  const forwarded = req?.headers?.["x-forwarded-for"];
  const ipAddress =
    (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
    req?.ip ||
    null;
  const userAgent = req?.headers?.["user-agent"] || null;

  await prisma.session.create({
    data: { userId, tokenHash, expiresAt, ipAddress, userAgent },
  });

  res.cookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSec * 1000,
  });

  return rawToken;
}

export async function resolveSessionUser(req) {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (!rawToken) return null;

    const tokenHash = hashToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            profile: true,
            agentProfile: true,
            builderProfile: true,
            adminUser: { include: { role: true } },
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      return null;
    }

    if (session.user.status !== "ACTIVE" && session.user.status !== "PENDING_VERIFICATION") {
      return null;
    }

    return session.user;
  } catch {
    return null;
  }
}

export async function revokeCurrentSession(req, res) {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }
  res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
}
