import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const PORT = 5203;
const BASE_URL = `http://localhost:${PORT}`;
const prisma = new PrismaClient();

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn("node", ["src/server.js"], {
      cwd: process.cwd(),
      env: { ...process.env, PORT: String(PORT), NODE_ENV: "development" },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let logs = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`Server startup timeout. Logs:\n${logs}`));
    }, 15000);

    child.stdout.on("data", (chunk) => {
      const text = chunk.toString();
      logs += text;
      if (text.includes("listening on")) {
        clearTimeout(timer);
        resolve(child);
      }
    });
    child.stderr.on("data", (chunk) => {
      logs += chunk.toString();
    });
  });
}

function extractCookie(res) {
  const raw = res.headers.get("set-cookie") || "";
  const match = raw.match(/him_session=[^;]+/);
  return match ? match[0] : "";
}

async function run() {
  const server = await startServer();
  const testEmail = `phase3.seller.${Date.now()}@himestates.in`;
  const testPhone = "9816099887";
  let createdUserId = null;
  let createdPropertyId = null;

  try {
    // 1. Register seller
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Phase3 Test Seller",
        email: testEmail,
        phone: testPhone,
        role: "OWNER",
        password: "OldPassword@123",
      }),
    });
    assert.equal(regRes.status, 201, "Expected 201 on register");
    let cookie = extractCookie(regRes);
    assert.ok(cookie, "Expected session cookie on register");
    const regJson = await regRes.json();
    createdUserId = regJson.data.id;
    assert.ok(regJson.data.devVerificationToken, "Expected dev verification token");

    // 2. Verify email
    const verifyEmailRes = await fetch(`${BASE_URL}/api/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: regJson.data.devVerificationToken }),
    });
    assert.equal(verifyEmailRes.status, 200);

    // 3. Send & verify mobile OTP
    const sendOtpRes = await fetch(`${BASE_URL}/api/auth/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ phone: testPhone }),
    });
    assert.equal(sendOtpRes.status, 200);
    const otpJson = await sendOtpRes.json();
    assert.ok(otpJson.data.devOtpPreview, "Expected dev OTP code");

    const verifyOtpRes = await fetch(`${BASE_URL}/api/auth/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ phone: testPhone, otp: otpJson.data.devOtpPreview }),
    });
    assert.equal(verifyOtpRes.status, 200);

    // 4. Create DRAFT listing
    const createDraftRes = await fetch(`${BASE_URL}/api/properties`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        title: "Phase 3 Verification Mountain Villa Solan",
        categorySlug: "villas-cottages",
        subcategory: "Luxury villas",
        description: "A scenic stone and timber villa created for automated Phase 3 verification.",
        priceInr: 21000000,
        priceNegotiability: "NEGOTIABLE",
        sellerType: "OWNER",
        state: "Himachal Pradesh",
        district: "Solan",
        city: "Solan",
        locality: "Barog",
        fullAddress: "Ridge Road, Barog, Solan",
        pinCode: "173211",
        landAreaValue: 2,
        landAreaUnit: "BIGHA",
        saveAsDraft: true,
      }),
    });
    assert.equal(createDraftRes.status, 201);
    const draftJson = await createDraftRes.json();
    createdPropertyId = draftJson.data.id;
    assert.equal(draftJson.data.status, "DRAFT");

    // 5. Seller CANNOT self-approve
    const selfApproveRes = await fetch(`${BASE_URL}/api/properties/${createdPropertyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ status: "APPROVED" }),
    });
    assert.equal(selfApproveRes.status, 403, "Normal user must get 403 when attempting self-approval");

    // 6. Seller submits draft -> PENDING
    const submitRes = await fetch(`${BASE_URL}/api/properties/${createdPropertyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ status: "PENDING" }),
    });
    assert.equal(submitRes.status, 200);
    const submitJson = await submitRes.json();
    assert.equal(submitJson.data.status, "PENDING");

    // 7. Favourites workflow using an existing approved property
    const approved = await prisma.property.findFirst({
      where: { status: "APPROVED", isPublished: true },
      select: { id: true },
    });
    const addFavRes = await fetch(`${BASE_URL}/api/favourites`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ propertyId: approved.id }),
    });
    assert.equal(addFavRes.status, 201);

    const listFavRes = await fetch(`${BASE_URL}/api/favourites`, {
      headers: { Cookie: cookie },
    });
    const listFavJson = await listFavRes.json();
    assert.ok(listFavJson.data.some((p) => p.id === approved.id));

    const delFavRes = await fetch(`${BASE_URL}/api/favourites/${approved.id}`, {
      method: "DELETE",
      headers: { Cookie: cookie },
    });
    assert.equal(delFavRes.status, 200);

    // 8. Forgot password -> reset password -> login with new password
    const forgotRes = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail }),
    });
    assert.equal(forgotRes.status, 200);
    const forgotJson = await forgotRes.json();
    assert.ok(forgotJson.data.devResetToken);

    const resetRes = await fetch(`${BASE_URL}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: forgotJson.data.devResetToken,
        password: "NewPassword@456",
      }),
    });
    assert.equal(resetRes.status, 200);

    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, password: "NewPassword@456" }),
    });
    assert.equal(loginRes.status, 200);
    cookie = extractCookie(loginRes);
    assert.ok(cookie);

    console.log("Phase 3 Auth, OTP, Draft/Pending, Anti-Self-Approval, Favourites & Reset PASSED!");
  } finally {
    if (createdPropertyId) {
      await prisma.property.deleteMany({ where: { id: createdPropertyId } });
    }
    if (createdUserId) {
      await prisma.auditLog.deleteMany({ where: { actorUserId: createdUserId } });
      await prisma.user.deleteMany({ where: { id: createdUserId } });
    }
    await prisma.$disconnect();
    server.kill();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
