import { Router } from "express";
import multer from "multer";
import { created } from "../http/response.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { saveUploadedFile } from "../storage/uploadService.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

router.post(
  "/",
  rateLimit({ bucket: "media-upload", limit: 25 }),
  upload.single("file"),
  async (req, res) => {
    const kind = String(req.body?.kind || "image");
    const uploaded = await saveUploadedFile(req.file, kind);
    return created(res, uploaded);
  }
);

export default router;
