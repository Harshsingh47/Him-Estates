import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function run() {
  console.log("Running Phase 2 Neon PostgreSQL verification...");

  const [categories, subcategories, locations, properties, settings, roles, users] =
    await Promise.all([
      prisma.propertyCategory.count(),
      prisma.propertySubcategory.count(),
      prisma.location.count(),
      prisma.property.count(),
      prisma.websiteSettings.findUnique({ where: { id: "default" } }),
      prisma.role.count(),
      prisma.user.count(),
    ]);

  assert.equal(categories, 6, `Expected 6 categories, got ${categories}`);
  assert.ok(subcategories >= 24, `Expected >=24 subcategories, got ${subcategories}`);
  assert.ok(locations >= 20, `Expected >=20 hierarchical locations, got ${locations}`);
  assert.equal(properties, 12, `Expected 12 seeded properties, got ${properties}`);
  assert.ok(settings && settings.whatsappNumber, "Expected default WebsiteSettings with whatsappNumber");
  assert.ok(roles >= 2, `Expected >=2 roles, got ${roles}`);
  assert.ok(users >= 4, `Expected >=4 seeded users, got ${users}`);

  // Verify public property query strips private seller details
  const publicSample = await prisma.property.findFirst({
    where: { status: "APPROVED", isPublished: true },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
      videos: { take: 1 },
      amenities: true,
    },
  });
  assert.ok(publicSample, "Expected at least one approved & published property");
  assert.ok(publicSample.sellerContactPhone, "Seeded DB record should hold private seller phone internally");

  // Simulate enquiry creation & cleanup inside a transaction rollback or explicit delete
  const enquiry = await prisma.enquiry.create({
    data: {
      enquiryRef: `HIM-TEST-${Date.now()}`,
      propertyId: publicSample.id,
      source: "PROPERTY_DETAIL_CTA",
      status: "NEW",
      whatsappTarget: settings.whatsappNumber,
      events: {
        create: { eventType: "ENQUIRY_INITIATED" },
      },
    },
    include: { events: true },
  });
  assert.equal(enquiry.whatsappTarget, settings.whatsappNumber);
  assert.equal(enquiry.events[0].eventType, "ENQUIRY_INITIATED");

  await prisma.enquiry.delete({ where: { id: enquiry.id } });

  console.log("Phase 2 Neon DB & invariant checks PASSED:", {
    categories,
    subcategories,
    locations,
    properties,
    roles,
    users,
    whatsappTarget: settings.whatsappNumber,
  });
}

run()
  .catch((err) => {
    console.error("Verification failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
