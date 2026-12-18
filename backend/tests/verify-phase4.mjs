import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const PORT = 5204;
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
  let tempPropId = null;

  try {
    // 1. Non-admin seller cannot access /api/admin/overview (403)
    const sellerLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "owner.demo@himestates.in",
        password: "SellerDemo@2026!",
      }),
    });
    assert.equal(sellerLogin.status, 200);
    const sellerCookie = extractCookie(sellerLogin);

    const forbiddenAdmin = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: sellerCookie },
    });
    assert.equal(forbiddenAdmin.status, 403, "Non-admin must get 403 on /api/admin/overview");

    // 2. Super Admin login
    const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@himestates.in";
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || "HimEstatesAdmin@2026!";
    const adminLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    });
    assert.equal(adminLogin.status, 200, "Super Admin login must succeed");
    const adminCookie = extractCookie(adminLogin);
    assert.ok(adminCookie, "Expected Super Admin session cookie");

    // 3. Overview KPIs
    const ovRes = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(ovRes.status, 200);
    const ovJson = await ovRes.json();
    assert.ok(ovJson.data.properties.total >= 12);
    assert.ok(ovJson.data.categoryBreakdown.length === 6);

    // 4. Seller submits PENDING listing -> Admin approves -> verifies public -> Admin rejects -> edits -> deletes
    const submitRes = await fetch(`${BASE_URL}/api/properties`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: sellerCookie },
      body: JSON.stringify({
        title: "Phase 4 Moderation Test Pine Cottage",
        categorySlug: "villas-cottages",
        subcategory: "Mountain cottages",
        description: "Test mountain cottage submitted for Phase 4 admin approval and rejection tests.",
        priceInr: 18000000,
        priceNegotiability: "NEGOTIABLE",
        sellerType: "OWNER",
        state: "Himachal Pradesh",
        district: "Solan",
        city: "Solan",
        locality: "Barog",
        fullAddress: "Ridge Road, Barog, Solan",
        pinCode: "173211",
        landAreaValue: 1.5,
        landAreaUnit: "BIGHA",
      }),
    });
    assert.equal(submitRes.status, 201);
    const submitJson = await submitRes.json();
    tempPropId = submitJson.data.id;
    const tempSlug = submitJson.data.slug;

    // Approve
    const appRes = await fetch(`${BASE_URL}/api/admin/properties/${tempPropId}/approve`, {
      method: "PATCH",
      headers: { Cookie: adminCookie },
    });
    assert.equal(appRes.status, 200);
    const pubCheck1 = await fetch(`${BASE_URL}/api/properties/${tempSlug}`);
    assert.equal(pubCheck1.status, 200, "Approved listing must be visible publicly");

    // Reject with reason
    const rejRes = await fetch(`${BASE_URL}/api/admin/properties/${tempPropId}/reject`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ rejectionReason: "Incomplete site photographs." }),
    });
    assert.equal(rejRes.status, 200);
    const pubCheck2 = await fetch(`${BASE_URL}/api/properties/${tempSlug}`);
    assert.equal(pubCheck2.status, 404, "Rejected listing must NOT be visible publicly");

    // Edit
    const editRes = await fetch(`${BASE_URL}/api/admin/properties/${tempPropId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ title: "Phase 4 Edited Pine Cottage" }),
    });
    assert.equal(editRes.status, 200);

    // Delete
    const delRes = await fetch(`${BASE_URL}/api/admin/properties/${tempPropId}`, {
      method: "DELETE",
      headers: { Cookie: adminCookie },
    });
    assert.equal(delRes.status, 200);
    tempPropId = null;

    // 5. Verify Users, Categories, Locations, Settings, Audit Logs endpoints
    for (const path of [
      "/api/admin/users",
      "/api/admin/enquiries",
      "/api/admin/categories",
      "/api/admin/locations",
      "/api/admin/settings",
      "/api/admin/contact-messages",
      "/api/admin/audit-logs",
    ]) {
      const r = await fetch(`${BASE_URL}${path}`, { headers: { Cookie: adminCookie } });
      assert.equal(r.status, 200, `Expected 200 on ${path}, got ${r.status}`);
    }

    console.log("Phase 4 Admin RBAC, Moderation, Edit/Delete & Management APIs PASSED!");
  } finally {
    if (tempPropId) {
      await prisma.property.deleteMany({ where: { id: tempPropId } });
    }
    await prisma.$disconnect();
    server.kill();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
