import { Router } from "express";
import { ok, fail } from "../http/response.js";

const router = Router();

/**
 * Future WhatsApp Business Cloud API webhook verification endpoint.
 */
router.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

  if (mode === "subscribe" && verifyToken && token === verifyToken) {
    return res.status(200).send(String(challenge || ""));
  }
  return fail(res, "FORBIDDEN", "Invalid webhook verification token.", 403);
});

/**
 * Future WhatsApp Business Cloud API inbound message/status webhook receiver.
 */
router.post("/webhook", (req, res) => {
  return ok(res, {
    received: true,
    mode: process.env.WHATSAPP_API_MODE || "click_to_chat",
    note: "Webhook scaffold ready for WhatsApp Business API integration.",
  });
});

export default router;
