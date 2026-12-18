import { Router } from "express";
import { ok, created } from "../http/response.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { attachOptionalUser } from "../middleware/auth.js";
import { createEnquirySchema, trackEnquirySchema } from "../validators/enquiry.js";
import { createPropertyEnquiry, markWhatsAppOpened } from "../services/enquiryService.js";

const router = Router();

router.post(
  "/",
  rateLimit({ bucket: "enquiries-create", limit: 30 }),
  attachOptionalUser,
  async (req, res) => {
    const parsed = createEnquirySchema.parse(req.body);
    const result = await createPropertyEnquiry({
      propertyId: parsed.propertyId,
      buyerUserId: req.user?.id || null,
      buyerName: parsed.buyerName || req.user?.profile?.fullName || null,
      buyerPhone: parsed.buyerPhone || req.user?.phone || null,
      buyerEmail: parsed.buyerEmail || req.user?.email || null,
      buyerMessage: parsed.buyerMessage || null,
      source: parsed.source,
      propertyUrl: parsed.propertyUrl,
    });
    return created(res, result);
  }
);

router.patch(
  "/:id/track",
  rateLimit({ bucket: "enquiries-track", limit: 60 }),
  attachOptionalUser,
  async (req, res) => {
    trackEnquirySchema.parse(req.body);
    const result = await markWhatsAppOpened(req.params.id, req.user?.id || null);
    return ok(res, result);
  }
);

export default router;
