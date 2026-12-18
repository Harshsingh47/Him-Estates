import { ZodError } from "zod";
import { fail } from "./response.js";

export class AppError extends Error {
  constructor(code, message, status = 400, details = undefined) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return fail(res, err.code, err.message, err.status, err.details);
  }

  if (err instanceof ZodError) {
    const issues = err.issues.map((i) => ({
      path: i.path.join("."),
      message: i.message,
    }));
    return fail(
      res,
      "VALIDATION_ERROR",
      issues[0]?.message || "Invalid request input.",
      400,
      issues
    );
  }

  if (err && typeof err === "object" && "code" in err) {
    if (err.code === "P2002") {
      return fail(res, "CONFLICT", "A record with that unique value already exists.", 409);
    }
    if (err.code === "P2025") {
      return fail(res, "NOT_FOUND", "The requested record was not found.", 404);
    }
    if (err.code === "P2003") {
      return fail(res, "INVALID_REFERENCE", "Referenced entity does not exist.", 400);
    }
    if (err.code === "LIMIT_FILE_SIZE") {
      return fail(res, "FILE_TOO_LARGE", "Uploaded file exceeds size limit.", 400);
    }
  }

  console.error(
    JSON.stringify({
      level: "error",
      timestamp: new Date().toISOString(),
      requestId: req?.requestId || null,
      message: err?.message || "Unhandled server error",
    })
  );
  return fail(res, "INTERNAL_ERROR", "An unexpected server error occurred.", 500, {
    requestId: req?.requestId || null,
  });
}
