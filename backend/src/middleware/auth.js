import { AppError } from "../http/errorHandler.js";
import { resolveSessionUser } from "../auth/session.js";

export async function attachOptionalUser(req, _res, next) {
  req.user = await resolveSessionUser(req);
  return next();
}

export async function requireAuth(req, _res, next) {
  const user = req.user || (await resolveSessionUser(req));
  if (!user) {
    return next(new AppError("UNAUTHORIZED", "Authentication required.", 401));
  }
  req.user = user;
  return next();
}

export function requireRoles(allowedRoles = []) {
  return async (req, res, next) => {
    await requireAuth(req, res, (err) => {
      if (err) return next(err);
      if (!allowedRoles.includes(req.user.role)) {
        return next(new AppError("FORBIDDEN", "You do not have permission for this action.", 403));
      }
      return next();
    });
  };
}

export async function requireSuperAdmin(req, res, next) {
  return requireRoles(["SUPER_ADMIN"])(req, res, next);
}
