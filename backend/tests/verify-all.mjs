import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const PORT = 5210;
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
    }, 30000);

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
  // Run unit checks first
  await import("./verify-unit.mjs");

  const server = await startServer();
  const suffix = Date.now();
  const sellerAEmail = `sec.seller.a.${suffix}@himestates.test`;
  const sellerBEmail = `sec.seller.b.${suffix}@himestates.test`;
  const createdUserIds = [];
  const createdPropertyIds = [];

  try {
    // 1. Health & Observability headers
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.ok(healthRes.headers.get("x-request-id"), "Expected X-Request-Id header");
    assert.equal(healthRes.headers.get("x-content-type-options"), "nosniff");
    assert.equal(healthRes.headers.get("x-frame-options"), "SAMEORIGIN");
    const healthJson = await healthRes.json();
    assert.equal(healthJson.data.status, "healthy");
    assert.equal(healthJson.data.database, "connected");
    assert.equal(typeof healthJson.data.dbLatencyMs, "number");

    // 2. Unauthenticated access rejection (401)
    for (const protectedPath of ["/api/admin/overview", "/api/admin/monitoring", "/api/properties/mine"]) {
      const unauth = await fetch(`${BASE_URL}${protectedPath}`);
      assert.equal(unauth.status, 401, `${protectedPath} must return 401 when unauthenticated`);
    }

    // 3. Register Seller A & Seller B atomically + Email Verification
    const regA = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Security Test Seller A",
        email: sellerAEmail,
        phone: "9816091111",
        password: "StrongPass@2026!",
        role: "OWNER",
      }),
    });
    assert.equal(regA.status, 201);
    const regAJson = await regA.json();
    createdUserIds.push(regAJson.data.id);
    const sellerACookie = extractCookie(regA);
    assert.ok(sellerACookie);
    assert.ok(regA.headers.get("set-cookie").toLowerCase().includes("httponly"));

    if (regAJson.data.devVerificationToken) {
      const verifyRes = await fetch(`${BASE_URL}/api/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: regAJson.data.devVerificationToken }),
      });
      assert.equal(verifyRes.status, 200);
    }

    // Wrong password returns 401 cleanly without leaking details
    const badLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: sellerAEmail, password: "WrongPassword@1!" }),
    });
    assert.equal(badLogin.status, 401);

    const regB = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Security Test Seller B",
        email: sellerBEmail,
        phone: "9816092222",
        password: "StrongPass@2026!",
        role: "OWNER",
      }),
    });
    assert.equal(regB.status, 201);
    createdUserIds.push((await regB.json()).data.id);
    const sellerBCookie = extractCookie(regB);

    // 4. RBAC Enforcement (Seller cannot access Admin APIs -> 403)
    const adminForbidden = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: sellerACookie },
    });
    assert.equal(adminForbidden.status, 403);

    // 5. Validation + Transaction + Self-Approval Block + Cross-User Isolation
    const badProp = await fetch(`${BASE_URL}/api/properties`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: sellerACookie },
      body: JSON.stringify({ title: "TooShort", priceInr: -10 }),
    });
    assert.equal(badProp.status, 400);

    const submitRes = await fetch(`${BASE_URL}/api/properties`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: sellerACookie },
      body: JSON.stringify({
        title: "Security Verification Pine Estate Solan",
        categorySlug: "land-plots",
        subcategory: "Residential land",
        description: "Temporary automated security and transaction verification listing in Solan Himachal Pradesh.",
        priceInr: 15000000,
        priceNegotiability: "NEGOTIABLE",
        sellerType: "OWNER",
        state: "Himachal Pradesh",
        district: "Solan",
        city: "Solan",
        locality: "Chambaghat",
        fullAddress: "Plot 99 Verification Road Chambaghat Solan HP",
        pinCode: "173213",
        landAreaValue: 5,
        landAreaUnit: "BISWA",
      }),
    });
    assert.equal(submitRes.status, 201);
    const createdProp = (await submitRes.json()).data;
    createdPropertyIds.push(createdProp.id);
    assert.equal(createdProp.status, "PENDING");

    // Seller cannot self-approve -> 403
    const selfApprove = await fetch(`${BASE_URL}/api/properties/${createdProp.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: sellerACookie },
      body: JSON.stringify({ status: "APPROVED" }),
    });
    assert.equal(selfApprove.status, 403);

    // Seller update validates input via updatePropertySchema -> 400 on negative price
    const badPatch = await fetch(`${BASE_URL}/api/properties/${createdProp.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: sellerACookie },
      body: JSON.stringify({ priceInr: -999 }),
    });
    assert.equal(badPatch.status, 400);

    // Cross-user isolation: Seller B cannot edit or delete Seller A's listing -> 403
    const crossEdit = await fetch(`${BASE_URL}/api/properties/${createdProp.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: sellerBCookie },
      body: JSON.stringify({ title: "Hijacked Title Attempt" }),
    });
    assert.equal(crossEdit.status, 403);

    const crossDelete = await fetch(`${BASE_URL}/api/properties/${createdProp.slug}`, {
      method: "DELETE",
      headers: { Cookie: sellerBCookie },
    });
    assert.equal(crossDelete.status, 403);

    // 6. Super Admin atomic approve + public seller privacy check + monitoring endpoint
    const adminLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.SEED_ADMIN_EMAIL || "admin@himestates.in",
        password: process.env.SEED_ADMIN_PASSWORD || "HimEstatesAdmin@2026!",
      }),
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = extractCookie(adminLogin);

    const approveRes = await fetch(`${BASE_URL}/api/admin/properties/${createdProp.id}/approve`, {
      method: "PATCH",
      headers: { Cookie: adminCookie },
    });
    assert.equal(approveRes.status, 200);

    const publicDetail = await fetch(`${BASE_URL}/api/properties/${createdProp.slug}`);
    assert.equal(publicDetail.status, 200);
    const pubText = await publicDetail.text();
    assert.equal(pubText.includes("9816091111"), false, "Public API must never leak seller phone");
    assert.equal(pubText.includes(sellerAEmail), false, "Public API must never leak seller email");
    assert.equal(JSON.parse(pubText).data.property.priceInr, null, "Public API must hide price until WhatsApp enquiry");

    const monRes = await fetch(`${BASE_URL}/api/admin/monitoring`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(monRes.status, 200);
    const monJson = await monRes.json();
    assert.equal(monJson.data.database.connected, true);
    assert.ok(monJson.data.runtime.totalRequests > 0);
    assert.equal(monJson.data.environment.databaseConfigured, true);

    // 7. Security Tests: Untrusted Origin, SQLi-shaped slug, invalid upload MIME, Rate Limit 429
    const evilOrigin = await fetch(`${BASE_URL}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://evil-attacker.example" },
      body: JSON.stringify({ propertyId: createdProp.id }),
    });
    assert.equal(evilOrigin.status, 403);

    const sqliRes = await fetch(`${BASE_URL}/api/properties/${encodeURIComponent("' OR '1'='1' --")}`);
    assert.equal(sqliRes.status, 404);
    const sqliBody = await sqliRes.text();
    assert.equal(sqliBody.includes("Prisma"), false, "Error response must not expose ORM internals");

    const fd = new FormData();
    fd.append("kind", "image");
    fd.append("file", new Blob(["<script>alert(1)</script>"], { type: "text/html" }), "evil.html");
    const uploadReject = await fetch(`${BASE_URL}/api/uploads`, {
      method: "POST",
      body: fd,
    });
    assert.equal(uploadReject.status, 400);

    // Rate limit 429 trigger on isolated synthetic IP
    let hit429 = false;
    for (let i = 0; i < 12; i++) {
      const rl = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Forwarded-For": "203.0.113.99" },
        body: JSON.stringify({ email: "nonexistent@himestates.test" }),
      });
      if (rl.status === 429) {
        hit429 = true;
        assert.ok(rl.headers.get("retry-after"), "429 response should include Retry-After");
        break;
      }
    }
    assert.equal(hit429, true, "Auth rate limiter must enforce 429 RATE_LIMITED");

    // 8. Performance Load Check (15 concurrent requests across read endpoints)
    const perfTargets = [
      `${BASE_URL}/api/health`,
      `${BASE_URL}/api/properties?limit=4`,
      `${BASE_URL}/api/settings`,
    ];
    const latencies = [];
    await Promise.all(
      Array.from({ length: 15 }, async (_, idx) => {
        const target = perfTargets[idx % perfTargets.length];
        const t0 = Date.now();
        const r = await fetch(target);
        await r.text();
        assert.equal(r.status, 200, `Perf request failed on ${target}`);
        latencies.push(Date.now() - t0);
      })
    );
    latencies.sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)];
    const p95 = latencies[Math.floor(latencies.length * 0.95)];
    console.log(`Performance check (15 concurrent calls): p50=${p50}ms, p95=${p95}ms`);
    assert.ok(p95 < 4000, `Expected p95 latency under 4000ms, got ${p95}ms`);

    console.log("All automated E2E, RBAC, Transaction, Security, and Performance tests passed!");
  } finally {
    if (createdPropertyIds.length > 0) {
      await prisma.featuredProperty.deleteMany({ where: { propertyId: { in: createdPropertyIds } } }).catch(() => {});
      await prisma.property.deleteMany({ where: { id: { in: createdPropertyIds } } }).catch(() => {});
    }
    if (createdUserIds.length > 0) {
      await prisma.notification.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
      await prisma.auditLog.deleteMany({ where: { actorUserId: { in: createdUserIds } } }).catch(() => {});
      await prisma.session.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } }).catch(() => {});
    }
    await prisma.auditLog.deleteMany({ where: { entityId: { in: createdPropertyIds } } }).catch(() => {});
    server.kill();
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
