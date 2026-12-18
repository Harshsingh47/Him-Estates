import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const PORT = 5205;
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
  const server = await startServer();
  const createdEnquiryIds = [];
  let originalSettings = null;
  let adminCookie = "";

  try {
    // 1. Fetch a public approved property and verify zero seller phone leakage
    const listRes = await fetch(`${BASE_URL}/api/properties?limit=1`);
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    const sampleProperty = Array.isArray(listJson.data) ? listJson.data[0] : listJson.data?.items?.[0];
    assert.ok(sampleProperty?.id, "Expected at least one approved property");

    const detailRes = await fetch(`${BASE_URL}/api/properties/${sampleProperty.slug}`);
    assert.equal(detailRes.status, 200);
    const detailJson = await detailRes.json();
    const detailStr = JSON.stringify(detailJson.data);
    for (const forbidden of ["sellerContactPhone", "sellerContactEmail", "9816011111", "9816022222", "9816033333"]) {
      assert.equal(detailStr.includes(forbidden), false, `Public detail must not leak ${forbidden}`);
    }

    // 2. Unauthenticated guest buyer initiates WhatsApp enquiry
    const createRes = await fetch(`${BASE_URL}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId: sampleProperty.id,
        buyerName: "Phase5 Test Buyer",
        buyerPhone: "+91 9816099999",
        source: "PROPERTY_DETAIL_CTA",
        propertyUrl: `http://localhost:3000/properties/${sampleProperty.slug}`,
      }),
    });
    assert.equal(createRes.status, 201, "Guest buyer must be able to create enquiry without login");
    const createJson = await createRes.json();
    const enq1 = createJson.data;
    createdEnquiryIds.push(enq1.enquiryId);

    assert.equal(enq1.whatsappTarget, "918091954311");
    assert.ok(enq1.whatsappUrl.startsWith("https://wa.me/918091954311?text="));
    const decodedText = decodeURIComponent(enq1.whatsappUrl.split("?text=")[1]);
    assert.ok(decodedText.includes(enq1.propertyCode), "Prefilled message must include propertyCode");
    assert.ok(decodedText.includes(enq1.enquiryRef), "Prefilled message must include enquiryRef");
    for (const sellerPhone of ["9816011111", "9816022222", "9816033333"]) {
      assert.equal(decodedText.includes(sellerPhone), false, "WhatsApp URL must never use seller phone");
    }

    // Verify ENQUIRY_INITIATED is recorded separately before WHATSAPP_OPENED
    const dbEnqBefore = await prisma.enquiry.findUnique({
      where: { id: enq1.enquiryId },
      include: { events: { orderBy: { createdAt: "asc" } } },
    });
    assert.equal(dbEnqBefore.whatsappOpenedAt, null, "whatsappOpenedAt must be null before tracking");
    assert.deepEqual(
      dbEnqBefore.events.map((e) => e.eventType),
      ["ENQUIRY_INITIATED"]
    );

    // 3. Track WHATSAPP_OPENED separately
    const trackRes = await fetch(`${BASE_URL}/api/enquiries/${enq1.enquiryId}/track`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "WHATSAPP_OPENED" }),
    });
    assert.equal(trackRes.status, 200);
    const trackJson = await trackRes.json();
    assert.ok(trackJson.data.whatsappOpenedAt, "whatsappOpenedAt must be set after tracking");

    const dbEnqAfterOpen = await prisma.enquiry.findUnique({
      where: { id: enq1.enquiryId },
      include: { events: { orderBy: { createdAt: "asc" } } },
    });
    assert.deepEqual(
      dbEnqAfterOpen.events.map((e) => e.eventType),
      ["ENQUIRY_INITIATED", "WHATSAPP_OPENED"]
    );

    // 4. Super Admin login & dynamic WebsiteSettings WhatsApp update test
    const adminLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.SEED_ADMIN_EMAIL || "admin@himestates.in",
        password: process.env.SEED_ADMIN_PASSWORD || "HimEstatesAdmin@2026!",
      }),
    });
    assert.equal(adminLogin.status, 200);
    adminCookie = extractCookie(adminLogin);

    const curSettingsRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(curSettingsRes.status, 200);
    originalSettings = (await curSettingsRes.json()).data;

    const updSetRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        whatsappNumber: "919999988888",
        whatsappDisplay: "+91 99999 88888",
      }),
    });
    assert.equal(updSetRes.status, 200);

    const dynamicCreateRes = await fetch(`${BASE_URL}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId: sampleProperty.id,
        source: "PROPERTY_DETAIL_CTA",
        propertyUrl: `http://localhost:3000/properties/${sampleProperty.slug}`,
      }),
    });
    assert.equal(dynamicCreateRes.status, 201);
    const dynamicEnq = (await dynamicCreateRes.json()).data;
    createdEnquiryIds.push(dynamicEnq.enquiryId);
    assert.equal(dynamicEnq.whatsappTarget, "919999988888");
    assert.ok(dynamicEnq.whatsappUrl.startsWith("https://wa.me/919999988888?text="));

    // Restore original settings immediately
    const restoreRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        whatsappNumber: originalSettings.whatsappNumber,
        whatsappDisplay: originalSettings.whatsappDisplay,
      }),
    });
    assert.equal(restoreRes.status, 200);

    // 5. Admin lead management stages: LEAD_CONTACTED -> LEAD_QUALIFIED -> DEAL_CLOSED
    const stages = [
      { status: "CONTACTED", eventType: "LEAD_CONTACTED", adminNotes: "Called buyer" },
      { status: "QUALIFIED", eventType: "LEAD_QUALIFIED", adminNotes: "Site visit scheduled" },
      { status: "CLOSED", eventType: "DEAL_CLOSED", adminNotes: "Deal closed by HimEstates" },
    ];
    for (const s of stages) {
      const stageRes = await fetch(`${BASE_URL}/api/admin/enquiries/${enq1.enquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify(s),
      });
      assert.equal(stageRes.status, 200, `Expected stage ${s.eventType} update to succeed`);
    }

    const adminListRes = await fetch(`${BASE_URL}/api/admin/enquiries`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(adminListRes.status, 200);
    const adminList = (await adminListRes.json()).data;
    const found = adminList.find((e) => e.id === enq1.enquiryId);
    assert.ok(found, "Admin enquiries list must include created enquiry");
    assert.equal(found.status, "CLOSED");
    const eventTypes = found.events.map((ev) => ev.eventType);
    for (const expectedEv of [
      "ENQUIRY_INITIATED",
      "WHATSAPP_OPENED",
      "LEAD_CONTACTED",
      "LEAD_QUALIFIED",
      "DEAL_CLOSED",
    ]) {
      assert.ok(eventTypes.includes(expectedEv), `Expected event ${expectedEv} in enquiry timeline`);
    }

    // 6. Future WhatsApp Business API webhook scaffold check
    const whGet = await fetch(`${BASE_URL}/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=abc`);
    assert.equal(whGet.status, 403);

    const whPost = await fetch(`${BASE_URL}/api/whatsapp/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ object: "whatsapp_business_account", entry: [] }),
    });
    assert.equal(whPost.status, 200);
    const whJson = await whPost.json();
    assert.equal(whJson.data.received, true);

    console.log("Phase 5 WhatsApp Enquiry & Lead Management verification passed successfully!");
  } finally {
    if (originalSettings && adminCookie) {
      await fetch(`${BASE_URL}/api/admin/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          whatsappNumber: originalSettings.whatsappNumber,
          whatsappDisplay: originalSettings.whatsappDisplay,
        }),
      }).catch(() => {});
    }
    if (createdEnquiryIds.length > 0) {
      await prisma.enquiry.deleteMany({
        where: { id: { in: createdEnquiryIds } },
      }).catch(() => {});
    }
    server.kill();
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
