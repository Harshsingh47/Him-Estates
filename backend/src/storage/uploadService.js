import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { AppError } from "../http/errorHandler.js";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const ALLOWED_DOC_TYPES = new Set(["application/pdf", "image/jpeg", "image/png"]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_DOC_BYTES = 10 * 1024 * 1024;

export async function saveUploadedFile(file, kind = "image") {
  if (!file || !file.buffer) {
    throw new AppError("VALIDATION_ERROR", "No valid file provided.", 400);
  }

  const mime = file.mimetype || "";
  const size = file.size || file.buffer.length;

  if (kind === "image") {
    if (!ALLOWED_IMAGE_TYPES.has(mime)) {
      throw new AppError("INVALID_FILE_TYPE", "Only JPG, PNG, and WebP images are allowed.", 400);
    }
    if (size > MAX_IMAGE_BYTES) {
      throw new AppError("FILE_TOO_LARGE", "Images must be under 10 MB.", 400);
    }
  } else if (kind === "video") {
    if (!ALLOWED_VIDEO_TYPES.has(mime)) {
      throw new AppError("INVALID_FILE_TYPE", "Only MP4, WebM, and MOV videos are allowed.", 400);
    }
    if (size > MAX_VIDEO_BYTES) {
      throw new AppError("FILE_TOO_LARGE", "Videos must be under 50 MB.", 400);
    }
  } else if (kind === "document") {
    if (!ALLOWED_DOC_TYPES.has(mime)) {
      throw new AppError("INVALID_FILE_TYPE", "Documents must be PDF, JPG, or PNG.", 400);
    }
    if (size > MAX_DOC_BYTES) {
      throw new AppError("FILE_TOO_LARGE", "Documents must be under 10 MB.", 400);
    }
  } else {
    throw new AppError("VALIDATION_ERROR", "Unsupported upload kind.", 400);
  }

  const ext = path.extname(file.originalname || "").toLowerCase().replace(/[^a-z0-9.]/g, "") || ".bin";
  const safeId = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  const provider = process.env.STORAGE_PROVIDER || "local";
  if (
    provider === "cloudinary" &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `himestates/${kind}s`;
    const signatureRaw = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash("sha1").update(signatureRaw).digest("hex");

    const formData = new FormData();
    formData.append("file", new Blob([file.buffer], { type: mime }), safeId);
    formData.append("api_key", process.env.CLOUDINARY_API_KEY);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const resourceType = kind === "video" ? "video" : kind === "document" ? "auto" : "image";
    const resp = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
      method: "POST",
      body: formData,
    });
    if (!resp.ok) {
      throw new AppError("UPLOAD_FAILED", "Cloud storage upload failed.", 502);
    }
    const data = await resp.json();
    return {
      url: data.secure_url,
      publicId: data.public_id,
      mimeType: mime,
      sizeBytes: size,
      provider: "cloudinary",
    };
  }

  const folderName = kind === "document" ? "private-docs" : `${kind}s`;
  const baseUploadDir = process.env.VERCEL
    ? path.join("/tmp", "uploads", folderName)
    : path.join(process.cwd(), "public", "uploads", folderName);
  await fs.mkdir(baseUploadDir, { recursive: true });
  await fs.writeFile(path.join(baseUploadDir, safeId), file.buffer);

  return {
    url: `/uploads/${folderName}/${safeId}`,
    publicId: `${folderName}/${safeId}`,
    mimeType: mime,
    sizeBytes: size,
    provider: "local",
  };
}
