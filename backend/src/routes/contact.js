import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { created } from "../http/response.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { contactMessageSchema } from "../validators/enquiry.js";

const router = Router();

router.post("/", rateLimit({ bucket: "contact-submit", limit: 10 }), async (req, res) => {
  const parsed = contactMessageSchema.parse(req.body);
  const record = await prisma.contactMessage.create({
    data: {
      name: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
      subject: parsed.subject,
      message: parsed.message,
      status: "NEW",
    },
    select: { id: true, status: true, createdAt: true },
  });
  return created(res, record);
});

export default router;
