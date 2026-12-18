import "dotenv/config";
import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { errorHandler } from "./http/errorHandler.js";
import { fail } from "./http/response.js";
import { validateEnvironment } from "./config/envCheck.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { originGuard } from "./middleware/originGuard.js";
import { rateLimit } from "./middleware/rateLimit.js";

import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import propertyRoutes from "./routes/properties.js";
import categoryRoutes from "./routes/categories.js";
import locationRoutes from "./routes/locations.js";
import enquiryRoutes from "./routes/enquiries.js";
import favouriteRoutes from "./routes/favourites.js";
import agentRoutes from "./routes/agents.js";
import builderRoutes from "./routes/builders.js";
import settingsRoutes from "./routes/settings.js";
import contactRoutes from "./routes/contact.js";
import uploadRoutes from "./routes/uploads.js";
import adminRoutes from "./routes/admin.js";
import whatsappRoutes from "./routes/whatsapp.js";

validateEnvironment();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.set("trust proxy", 1);

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(requestLogger);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(originGuard(allowedOrigins));
app.use("/api", (req, res, next) => {
  if (req.path === "/health") return next();
  return rateLimit({ bucket: "global-api", limit: 240 })(req, res, next);
});
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Serve public uploaded media (never private-docs)
const publicUploadsBase = process.env.VERCEL
  ? path.join("/tmp", "uploads")
  : path.join(process.cwd(), "public", "uploads");

app.use("/uploads/images", express.static(path.join(publicUploadsBase, "images")));
app.use("/uploads/videos", express.static(path.join(publicUploadsBase, "videos")));

// REST API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/favourites", favouriteRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/builders", builderRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/whatsapp", whatsappRoutes);

app.use((_req, res) => {
  return fail(res, "NOT_FOUND", "API endpoint not found.", 404);
});

app.use(errorHandler);

if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log(`HimEstates Backend API listening on http://localhost:${PORT}`);
  });

  // Keep idle sockets open longer than upstream proxy pools (avoids ECONNRESET after 5s default)
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  process.on("unhandledRejection", (reason) => {
    console.error("[Unhandled Rejection]", reason);
  });
}

export default app;
