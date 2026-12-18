import assert from "node:assert/strict";
import { createPropertySchema, updatePropertySchema } from "../src/validators/property.js";
import { createEnquirySchema, contactMessageSchema } from "../src/validators/enquiry.js";
import { registerSchema, loginSchema } from "../src/validators/auth.js";
import { buildPrefilledPropertyMessage, getWhatsAppProvider } from "../src/services/whatsappProvider.js";
import { originGuard } from "../src/middleware/originGuard.js";
import { rateLimit } from "../src/middleware/rateLimit.js";
import { recordRequestMetric, getRuntimeMetrics } from "../src/observability/metrics.js";

// 1. Zod Input Validation checks
assert.throws(
  () =>
    createPropertySchema.parse({
      title: "Bad",
      categorySlug: "land-plots",
      description: "Too short",
      priceInr: -500,
      state: "Himachal Pradesh",
      district: "Solan",
      city: "Solan",
      locality: "Mall",
      fullAddress: "Address 123",
      pinCode: "1234",
      landAreaValue: 0,
    }),
  "Invalid createPropertySchema payload must be rejected"
);

const validPatch = updatePropertySchema.parse({
  title: "Updated Mountain Villa Listing",
  priceInr: 25000000,
});
assert.equal(validPatch.priceInr, 25000000);

assert.throws(
  () =>
    createEnquirySchema.parse({
      propertyId: "",
      buyerEmail: "not-an-email",
    }),
  "Invalid enquiry input must throw"
);

assert.throws(
  () =>
    contactMessageSchema.parse({
      name: "A",
      email: "bad",
      phone: "12345",
      subject: "Hi",
      message: "Short",
    }),
  "Invalid contact message must throw"
);

assert.throws(
  () =>
    registerSchema.parse({
      fullName: "Test Seller",
      email: "seller@example.com",
      phone: "1234567890",
      password: "weak",
      role: "SUPER_ADMIN",
    }),
  "Register schema must reject weak passwords, invalid phones, and SUPER_ADMIN escalation"
);

const loginParsed = loginSchema.parse({ email: "ADMIN@HIMESTATES.IN", password: "Password@123" });
assert.equal(loginParsed.email, "admin@himestates.in");

// 2. WhatsApp provider & prefilled message checks
const msg = buildPrefilledPropertyMessage({
  title: "Demo Listing — Kasauli Villa",
  propertyCode: "HIM-KAS-101",
  enquiryRef: "HIM-ENQ-2026-12345",
  location: "Kasauli, Solan, Himachal Pradesh",
  priceInr: 48500000,
  propertyUrl: "https://him-estates.vercel.app/properties/demo",
});
assert.ok(msg.includes("HIM-KAS-101"));
assert.ok(msg.includes("HIM-ENQ-2026-12345"));

const provider = getWhatsAppProvider();
const target = provider.buildEnquiryTarget({
  businessWhatsappNumber: "+91 80919-54311",
  message: msg,
});
assert.equal(target.whatsappTarget, "918091954311");
assert.ok(target.whatsappUrl.startsWith("https://wa.me/918091954311?text="));

// 3. OriginGuard CSRF defense check
const guard = originGuard(["https://him-estates.vercel.app"]);
let blockedStatus = null;
guard(
  { method: "POST", path: "/api/enquiries", headers: { origin: "https://evil-site.example" } },
  {
    status(code) {
      blockedStatus = code;
      return { json() {} };
    },
  },
  () => {
    throw new Error("Untrusted origin should not call next()");
  }
);
assert.equal(blockedStatus, 403);

let allowedCalled = false;
guard(
  { method: "POST", path: "/api/enquiries", headers: { origin: "https://him-estates.vercel.app" } },
  {},
  () => {
    allowedCalled = true;
  }
);
assert.equal(allowedCalled, true);

// 4. Rate limiter header + 429 behavior
const limiter = rateLimit({ bucket: "unit-test-bucket", limit: 2, windowMs: 60_000 });
for (let i = 0; i < 2; i++) {
  let okNext = false;
  limiter(
    { headers: {}, ip: "10.0.0.1" },
    { setHeader() {} },
    (err) => {
      if (!err) okNext = true;
    }
  );
  assert.equal(okNext, true);
}
let rateLimitErr = null;
limiter({ headers: {}, ip: "10.0.0.1" }, { setHeader() {} }, (err) => {
  rateLimitErr = err;
});
assert.equal(rateLimitErr?.code, "RATE_LIMITED");
assert.equal(rateLimitErr?.status, 429);

// 5. Runtime metrics collector sanity
recordRequestMetric({ status: 200, durationMs: 42, method: "GET", path: "/api/health", requestId: "unit-1" });
const snap = getRuntimeMetrics();
assert.ok(snap.totalRequests >= 1);

console.log("All unit, validation, security-middleware, and metrics checks passed!");
