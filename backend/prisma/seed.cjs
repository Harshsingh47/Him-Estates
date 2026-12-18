const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const CATEGORIES_DATA = [
  {
    name: "Land & Plots",
    slug: "land-plots",
    description:
      "Residential land, commercial land, agricultural holdings, investment plots, and orchard tracts.",
    iconName: "Mountain",
    displayOrder: 1,
    subcategories: [
      { name: "Residential land", slug: "residential-land" },
      { name: "Commercial land", slug: "commercial-land" },
      { name: "Agricultural land", slug: "agricultural-land" },
      { name: "Investment plots", slug: "investment-plots" },
      { name: "Orchard land", slug: "orchard-land" },
    ],
  },
  {
    name: "Residential Properties",
    slug: "residential",
    description: "Independent houses, apartments, farmhouses, and luxury homes for sale.",
    iconName: "Home",
    displayOrder: 2,
    subcategories: [
      { name: "Independent houses", slug: "independent-houses" },
      { name: "Apartments", slug: "apartments" },
      { name: "Farmhouses", slug: "farmhouses" },
      { name: "Luxury homes", slug: "luxury-homes" },
    ],
  },
  {
    name: "Villas & Cottages",
    slug: "villas-cottages",
    description: "Luxury villas, mountain cottages, holiday homes, and premium bungalows.",
    iconName: "Trees",
    displayOrder: 3,
    subcategories: [
      { name: "Luxury villas", slug: "luxury-villas" },
      { name: "Mountain cottages", slug: "mountain-cottages" },
      { name: "Holiday homes", slug: "holiday-homes" },
      { name: "Premium bungalows", slug: "premium-bungalows" },
    ],
  },
  {
    name: "Hotels & Resorts",
    slug: "hotels-resorts",
    description:
      "Hotels, resorts, guesthouses, boutique hotels, and hospitality investment properties.",
    iconName: "Building2",
    displayOrder: 4,
    subcategories: [
      { name: "Hotels", slug: "hotels" },
      { name: "Resorts", slug: "resorts" },
      { name: "Guesthouses", slug: "guesthouses" },
      { name: "Boutique hotels", slug: "boutique-hotels" },
      { name: "Hospitality investment properties", slug: "hospitality-investment-properties" },
    ],
  },
  {
    name: "Commercial Properties",
    slug: "commercial",
    description: "Shops, commercial buildings, offices, and commercial complexes.",
    iconName: "Briefcase",
    displayOrder: 5,
    subcategories: [
      { name: "Shops", slug: "shops" },
      { name: "Commercial buildings", slug: "commercial-buildings" },
      { name: "Offices", slug: "offices" },
      { name: "Commercial complexes", slug: "commercial-complexes" },
    ],
  },
  {
    name: "Investment Properties",
    slug: "investment",
    description:
      "Private estates, hospitality businesses, income-generating properties, and other opportunities.",
    iconName: "TrendingUp",
    displayOrder: 6,
    subcategories: [
      { name: "Estates", slug: "estates" },
      { name: "Hospitality businesses", slug: "hospitality-businesses" },
      { name: "Income-generating properties", slug: "income-generating-properties" },
      { name: "Other investment opportunities", slug: "other-investment-opportunities" },
    ],
  },
];

const UNIT_MAP = {
  Bigha: "BIGHA",
  Biswa: "BISWA",
  Marla: "MARLA",
  Kanal: "KANAL",
  Acre: "ACRE",
  "Sq. Ft.": "SQ_FT",
  "Sq. M.": "SQ_M",
};

const FURNISHING_MAP = {
  Unfurnished: "UNFURNISHED",
  "Semi-Furnished": "SEMI_FURNISHED",
  "Fully Furnished": "FULLY_FURNISHED",
};

const CONSTRUCTION_MAP = {
  "Ready to Move": "READY_TO_MOVE",
  "Under Construction": "UNDER_CONSTRUCTION",
  "New Launch": "NEW_LAUNCH",
  Resale: "RESALE",
  "Freehold Open Land": "FREEHOLD_OPEN_LAND",
};

const SEED_PROPERTIES = [
  {
    propertyCode: "HIM-KAS-101",
    slug: "deodar-crest-luxury-stone-villa-kasauli",
    title: "Demo Listing — Kasauli Stone & Cedar Villa",
    categorySlug: "villas-cottages",
    subcategorySlug: "luxury-villas",
    sellerKey: "builder",
    sellerType: "BUILDER",
    priceInr: 48500000,
    priceNegotiability: "NEGOTIABLE",
    district: "Solan",
    city: "Kasauli",
    locality: "Garkhal Ridge",
    fullAddress: "Plot 14, Deodar Ridge Road, Garkhal, Kasauli, Solan, Himachal Pradesh 173201",
    pinCode: "173201",
    latitude: 30.9013,
    longitude: 76.9649,
    landAreaValue: 18,
    landAreaUnit: "BISWA",
    builtUpAreaValue: 4200,
    builtUpAreaUnit: "SQ_FT",
    bedrooms: 4,
    bathrooms: 5,
    floors: 2,
    parking: "3 Covered + 2 Open",
    furnishing: "FULLY_FURNISHED",
    constructionStatus: "READY_TO_MOVE",
    roadConnectivity: "Blacktopped Link Road",
    roadWidth: "18 ft Wide Approach",
    waterAvailability: "24x7 Municipal + 10,000L Rainwater Storage",
    electricityAvailability: "Three-Phase HPSEB + Solar Backup",
    isFeatured: true,
    images: [
      { url: "/images/properties/kasauli-villa.jpg", alt: "Deodar Crest Villa exterior facade surrounded by Kasauli pines", isCover: true },
      { url: "/images/properties/interior-living.jpg", alt: "Warm timber living hall with mountain view windows", isCover: false },
      { url: "/images/hero-himalayas.jpg", alt: "Sunset ridge terrace overlooking Himalayan foothills", isCover: false },
    ],
    video: {
      url: "/images/properties/kasauli-villa.jpg",
      title: "Kasauli Ridge Architectural Walkthrough",
      durationText: "02:15",
      note: "High-definition property walkthrough preview available on enquiry.",
    },
    description:
      "Perched along a serene deodar-lined ridge near Garkhal, Kasauli, this custom-built stone and seasoned cedarwood residence offers uninterrupted valley views and complete privacy. Designed for discerning families seeking a refined Himalayan sanctuary just 90 minutes from Chandigarh, the villa features dual-aspect glass lounges, a heated dining veranda, landscaped terraced lawns, and independent staff quarters.",
    amenities: [
      "Panoramic Valley Deck",
      "Wood-Burning Fireplace",
      "Landscaped Terrace Lawn",
      "Solar Power Backup",
      "Modular Gourmet Kitchen",
      "Staff Quarters",
      "Stone Boundary Wall",
      "Gated Private Drive",
    ],
    categorySpecsJson: {
      viewType: "West-Facing Pine Valley & Sunset View",
      ownershipType: "Freehold (Himachali / Section 118 Eligible Guidance Available)",
    },
  },
  {
    propertyCode: "HIM-SOL-103",
    slug: "chail-road-orchard-investment-land-solan",
    title: "Demo Listing — Solan Orchard & Scenic Land Parcel",
    categorySlug: "land-plots",
    subcategorySlug: "orchard-land",
    sellerKey: "owner",
    sellerType: "OWNER",
    priceInr: 19500000,
    priceNegotiability: "NEGOTIABLE",
    district: "Solan",
    city: "Solan",
    locality: "Kandaghat – Chail Belt",
    fullAddress: "Kandaghat–Chail Highway Link, Sadhupul Vicinity, Solan, Himachal Pradesh 173215",
    pinCode: "173215",
    latitude: 30.9467,
    longitude: 77.1436,
    landAreaValue: 6.5,
    landAreaUnit: "BIGHA",
    builtUpAreaValue: null,
    builtUpAreaUnit: null,
    bedrooms: null,
    bathrooms: null,
    floors: null,
    parking: "On-Plot Space",
    furnishing: "NOT_APPLICABLE",
    constructionStatus: "FREEHOLD_OPEN_LAND",
    roadConnectivity: "Paved Highway / NH Frontage",
    roadWidth: "24 ft Highway Approach",
    waterAvailability: "Natural Spring + Borewell Point",
    electricityAvailability: "Transformer Line Adjacent",
    isFeatured: true,
    images: [
      { url: "/images/properties/solan-land.jpg", alt: "Terraced hillside land and orchard parcel in Solan", isCover: true },
      { url: "/images/hero-himalayas.jpg", alt: "Panoramic Himalayan valley vista from ridge", isCover: false },
    ],
    description:
      "A gently terraced 6.5-Bigha hillside holding positioned off the Kandaghat–Chail corridor. Enjoying direct 24-ft paved road access, abundant natural sunlight, and sweeping views across the Ashwani valley, the parcel suits a private estate compound, organic orchard retreat, or boutique eco-villas.",
    amenities: [
      "Direct Paved Road Frontage",
      "Demarcated Stone Boundary",
      "Gentle Build-Ready Terraces",
      "Electricity Pole on Boundary",
      "Clear Mutation & Tatima Records",
    ],
    categorySpecsJson: {
      landUse: "Agricultural / Orchard & Estate Development",
      terrain: "Gentle South-West Facing Terraced Slope",
      roadWidth: "24 ft Blacktopped Road",
      boundaryInfo: "Complete Dry-Stone & Wire Fencing",
    },
  },
  {
    propertyCode: "HIM-MNL-104",
    slug: "alpine-crest-boutique-resort-manali",
    title: "Demo Listing — Manali Boutique Mountain Resort",
    categorySlug: "hotels-resorts",
    subcategorySlug: "boutique-hotels",
    sellerKey: "agent",
    sellerType: "AGENT",
    priceInr: 145000000,
    priceNegotiability: "NEGOTIABLE",
    district: "Kullu",
    city: "Manali",
    locality: "Prini – Naggar Road",
    fullAddress: "Naggar Road, Prini, Manali, Kullu, Himachal Pradesh 175143",
    pinCode: "175143",
    latitude: 32.2225,
    longitude: 77.1931,
    landAreaValue: 4.5,
    landAreaUnit: "BIGHA",
    builtUpAreaValue: 18500,
    builtUpAreaUnit: "SQ_FT",
    bedrooms: 22,
    bathrooms: 24,
    floors: 4,
    parking: "18 Cars + Coach Bay",
    furnishing: "FULLY_FURNISHED",
    constructionStatus: "READY_TO_MOVE",
    roadConnectivity: "Paved Highway / NH Frontage",
    roadWidth: "30 ft Two-Lane Road",
    waterAvailability: "Dual Borewell + 40,000L Filtration",
    electricityAvailability: "Commercial HT + 125 kVA DG Set",
    isFeatured: true,
    images: [
      { url: "/images/properties/manali-resort.jpg", alt: "Boutique timber-and-stone mountain resort in Manali", isCover: true },
      { url: "/images/properties/interior-living.jpg", alt: "Warm alpine guest lounge and fireplace", isCover: false },
    ],
    video: {
      url: "/images/properties/manali-resort.jpg",
      title: "Manali Boutique Resort Aerial & Courtyard Overview",
      durationText: "03:10",
      note: "Operational deck & financial overview shared directly via HimEstates advisory.",
    },
    description:
      "An operational 22-key luxury mountain resort on the scenic Prini–Naggar corridor overlooking snow-clad Pir Panjal peaks. Built in authentic Kathkuni-inspired stone and deodar woodwork, the asset includes a 60-cover panoramic restaurant, landscaped courtyard, wellness spa wing, and all valid tourism & pollution clearances.",
    amenities: [
      "60-Cover All-Day Restaurant",
      "Landscaped Event Courtyard",
      "125 kVA Silent DG Backup",
      "Commercial Kitchen & Cold Storage",
      "Spa & Wellness Suite",
      "Staff Hostel Block",
      "Dedicated Coach Parking",
    ],
    categorySpecsJson: {
      numberOfRooms: "22 Luxury Suites & Rooms",
      restaurantAvailability: "Yes — 60-Cover Indoor & Terrace Dining",
      operationalStatus: "Fully Operational Turnkey Asset",
      businessDetails: "Active Tourism Registration, Fire NOC & FSSAI Compliant",
    },
  },
  {
    propertyCode: "HIM-SHM-112",
    slug: "shimla-bcs-commercial-office-retail-suite",
    title: "Demo Listing — Shimla High-Street Commercial Suite",
    categorySlug: "commercial",
    subcategorySlug: "offices",
    sellerKey: "builder",
    sellerType: "BUILDER",
    priceInr: 22000000,
    priceNegotiability: "FIXED",
    district: "Shimla",
    city: "Shimla",
    locality: "New Shimla – BCS",
    fullAddress: "Sector 2 Commercial Arcade, New Shimla, Himachal Pradesh 171009",
    pinCode: "171009",
    latitude: 31.0846,
    longitude: 77.1753,
    landAreaValue: 2600,
    landAreaUnit: "SQ_FT",
    builtUpAreaValue: 2600,
    builtUpAreaUnit: "SQ_FT",
    bedrooms: null,
    bathrooms: 2,
    floors: 1,
    parking: "4 Reserved Bays",
    furnishing: "SEMI_FURNISHED",
    constructionStatus: "READY_TO_MOVE",
    roadConnectivity: "Paved Highway / NH Frontage",
    roadWidth: "35 ft Sector Boulevard",
    waterAvailability: "24x7 Municipal",
    electricityAvailability: "Commercial Three-Phase",
    isFeatured: true,
    images: [
      { url: "/images/properties/commercial-complex.jpg", alt: "New Shimla commercial complex facade", isCover: true },
    ],
    description:
      "Corner-facing 2,600 sq.ft commercial office and wealth-advisory floor in New Shimla with elevator access, reserved parking, and strong surrounding residential catchment.",
    amenities: [
      "Elevator Access",
      "Reserved Parking",
      "Corner Glass Elevation",
      "Power Backup Provision",
    ],
    categorySpecsJson: {
      frontageWidth: "45 Feet Corner Exposure",
      floorPlates: "Single Contiguous First-Floor Suite",
    },
  },
];

async function upsertLocation(data) {
  const existing = await prisma.location.findFirst({
    where: {
      level: data.level,
      slug: data.slug,
      parentId: data.parentId ?? null,
    },
  });
  if (existing) {
    return prisma.location.update({
      where: { id: existing.id },
      data,
    });
  }
  return prisma.location.create({ data });
}

async function main() {
  console.log("Seeding HimEstates PostgreSQL database...");

  // 1. Roles
  const superAdminRole = await prisma.role.upsert({
    where: { name: "SUPER_ADMIN" },
    update: {},
    create: {
      name: "SUPER_ADMIN",
      description: "Full platform administration access",
      permissions: { all: true },
    },
  });

  await prisma.role.upsert({
    where: { name: "CONTENT_MODERATOR" },
    update: {},
    create: {
      name: "CONTENT_MODERATOR",
      description: "Property review and moderation",
      permissions: { properties: ["read", "approve", "reject"] },
    },
  });

  // 2. Super Admin + Sample Sellers
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@himestates.in";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "HimEstatesAdmin@2026!";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "SUPER_ADMIN", status: "ACTIVE" },
    create: {
      email: adminEmail,
      phone: "9816054321",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      phoneVerifiedAt: new Date(),
      profile: {
        create: {
          fullName: "HimEstates Super Admin",
          city: "Solan",
          state: "Himachal Pradesh",
        },
      },
    },
  });

  await prisma.adminUser.upsert({
    where: { userId: adminUser.id },
    update: { isActive: true, roleId: superAdminRole.id },
    create: {
      userId: adminUser.id,
      roleId: superAdminRole.id,
      isActive: true,
    },
  });

  const sellerMap = {
    owner: adminUser,
    agent: adminUser,
    builder: adminUser,
  };

  // 3. WebsiteSettings (default singleton)
  await prisma.websiteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "HimEstates",
      tagline: "REAL ESTATE · PROPERTY · INVESTMENTS · INTERIOR",
      whatsappNumber: process.env.DEFAULT_WHATSAPP_NUMBER || "918091954311",
      whatsappDisplay: "+91 80919 54311",
      supportEmail: "enquiries@himestates.in",
      supportPhone: "+91 98160 54321",
      officeAddress: "The Mall Road, Near Chambaghat Ridge, Solan, Himachal Pradesh 173212",
      officeHours: "Monday – Saturday, 9:30 AM – 6:30 PM IST",
      socialLinksJson: {
        instagram: "https://instagram.com/himestates",
        facebook: "https://facebook.com/himestates",
        linkedin: "https://linkedin.com/company/himestates",
        youtube: "https://youtube.com/@himestates",
      },
      homepageBannersJson: [
        {
          id: "hero-default",
          title: "Discover Exceptional Properties in the Himalayas",
          subtitle:
            "HimEstates connects discerning buyers and investors with curated land parcels, luxury villas, mountain cottages, residential estates, commercial assets, and turnkey hospitality properties available for outright sale.",
          imageUrl: "/images/hero-himalayas.jpg",
          isActive: true,
        },
      ],
      seoDefaultsJson: {
        title: "HimEstates | Luxury & Investment Real Estate in Himachal Pradesh",
        description:
          "Discover curated villas, cottages, residential homes, land & plots, hotels, resorts, and commercial properties for sale across Himachal Pradesh and India.",
      },
      footerContentJson: {
        copyright: "HimEstates. All rights reserved. Sale-Only Real Estate Marketplace.",
      },
      updatedById: adminUser.id,
    },
  });

  // 4. Categories & Subcategories
  const categoryIdBySlug = {};
  const subcategoryIdByKey = {};

  for (const cat of CATEGORIES_DATA) {
    const createdCat = await prisma.propertyCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        iconName: cat.iconName,
        displayOrder: cat.displayOrder,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        iconName: cat.iconName,
        displayOrder: cat.displayOrder,
      },
    });
    categoryIdBySlug[cat.slug] = createdCat.id;

    for (let i = 0; i < cat.subcategories.length; i += 1) {
      const sub = cat.subcategories[i];
      const createdSub = await prisma.propertySubcategory.upsert({
        where: {
          categoryId_slug: { categoryId: createdCat.id, slug: sub.slug },
        },
        update: { name: sub.name, displayOrder: i + 1 },
        create: {
          categoryId: createdCat.id,
          name: sub.name,
          slug: sub.slug,
          displayOrder: i + 1,
        },
      });
      subcategoryIdByKey[`${cat.slug}:${sub.slug}`] = createdSub.id;
    }
  }

  // 5. Hierarchical Locations (Country -> State -> District -> City -> Locality)
  const india = await upsertLocation({
    name: "India",
    slug: "india",
    level: "COUNTRY",
    parentId: null,
    stateCode: "IN",
    isFeatured: false,
    displayOrder: 1,
  });

  const hp = await upsertLocation({
    name: "Himachal Pradesh",
    slug: "himachal-pradesh",
    level: "STATE",
    parentId: india.id,
    stateCode: "HP",
    isFeatured: true,
    displayOrder: 1,
  });

  const districtsConfig = [
    {
      name: "Solan",
      slug: "solan",
      isFeatured: true,
      elevation: "1,500m",
      subtitle: "Pine ridges, orchard estates & hillside plots",
      cities: [
        { name: "Solan", slug: "solan", isFeatured: true, elevation: "1,500m", localities: ["The Mall – Chambaghat Corridor", "Barog Heights", "Kandaghat – Chail Belt"] },
        { name: "Kasauli", slug: "kasauli", isFeatured: true, elevation: "1,927m", localities: ["Garkhal Ridge", "Sanawar Slope"] },
      ],
    },
    {
      name: "Shimla",
      slug: "shimla",
      isFeatured: true,
      elevation: "2,200m",
      subtitle: "Heritage cottages, Mashobra estates & city retail",
      cities: [
        { name: "Shimla", slug: "shimla", isFeatured: true, elevation: "2,200m", localities: ["Mashobra", "Chail – Kufri Link", "New Shimla – BCS"] },
      ],
    },
    {
      name: "Kangra",
      slug: "kangra",
      isFeatured: true,
      elevation: "1,457m",
      subtitle: "Dhauladhar-facing residences & tea estate bungalows",
      cities: [
        { name: "Dharamshala", slug: "dharamshala", isFeatured: true, elevation: "1,457m", localities: ["Khaniara – Sidhbari", "McLeod Ganj"] },
        { name: "Palampur", slug: "palampur", isFeatured: false, elevation: "1,220m", localities: ["Bundla Tea Estate Vicinity"] },
      ],
    },
    {
      name: "Kullu",
      slug: "kullu",
      isFeatured: true,
      elevation: "2,050m",
      subtitle: "Snow-view boutique hotels, cottages & river orchards",
      cities: [
        { name: "Manali", slug: "manali", isFeatured: true, elevation: "2,050m", localities: ["Prini – Naggar Road", "Naggar Heritage Zone"] },
        { name: "Kullu", slug: "kullu", isFeatured: true, elevation: "1,279m", localities: ["Raison – Katrain Belt"] },
      ],
    },
    { name: "Sirmaur", slug: "sirmaur", isFeatured: false, cities: [{ name: "Nahan", slug: "nahan", isFeatured: false, localities: ["Renuka Ji Road"] }] },
    { name: "Mandi", slug: "mandi", isFeatured: false, cities: [{ name: "Mandi", slug: "mandi", isFeatured: false, localities: ["Victoria Bridge Sector"] }] },
    { name: "Chamba", slug: "chamba", isFeatured: false, cities: [{ name: "Dalhousie", slug: "dalhousie", isFeatured: false, localities: ["Bakrota Hills"] }] },
    { name: "Una", slug: "una", isFeatured: false, cities: [] },
    { name: "Bilaspur", slug: "bilaspur", isFeatured: false, cities: [] },
    { name: "Hamirpur", slug: "hamirpur", isFeatured: false, cities: [] },
    { name: "Kinnaur", slug: "kinnaur", isFeatured: false, cities: [] },
  ];

  const localityLookup = {};

  for (let dIdx = 0; dIdx < districtsConfig.length; dIdx += 1) {
    const dist = districtsConfig[dIdx];
    const distNode = await upsertLocation({
      name: dist.name,
      slug: dist.slug,
      level: "DISTRICT",
      parentId: hp.id,
      elevation: dist.elevation || null,
      subtitle: dist.subtitle || null,
      isFeatured: dist.isFeatured,
      displayOrder: dIdx + 1,
    });

    for (let cIdx = 0; cIdx < dist.cities.length; cIdx += 1) {
      const city = dist.cities[cIdx];
      const cityNode = await upsertLocation({
        name: city.name,
        slug: city.slug,
        level: "CITY",
        parentId: distNode.id,
        elevation: city.elevation || null,
        isFeatured: city.isFeatured,
        displayOrder: cIdx + 1,
      });

      for (let lIdx = 0; lIdx < city.localities.length; lIdx += 1) {
        const locName = city.localities[lIdx];
        const locSlug = locName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        const locNode = await upsertLocation({
          name: locName,
          slug: locSlug,
          level: "LOCALITY",
          parentId: cityNode.id,
          isFeatured: false,
          displayOrder: lIdx + 1,
        });
        localityLookup[`${city.name}:${locName}`] = locNode.id;
      }
    }
  }

  // 6. Seed 4 Approved Demo Listings + Featured records
  let featuredOrder = 1;
  for (const prop of SEED_PROPERTIES) {
    const existingProp = await prisma.property.findUnique({
      where: { propertyCode: prop.propertyCode },
    });

    if (existingProp) {
      continue;
    }

    const seller = sellerMap[prop.sellerKey] || adminUser;
    const categoryId = categoryIdBySlug[prop.categorySlug];
    const subcategoryId = subcategoryIdByKey[`${prop.categorySlug}:${prop.subcategorySlug}`] || null;
    const locationId = localityLookup[`${prop.city}:${prop.locality}`] || null;

    const created = await prisma.property.create({
      data: {
        propertyCode: prop.propertyCode,
        title: prop.title,
        slug: prop.slug,
        description: prop.description,
        sellerId: seller.id,
        sellerType: prop.sellerType,
        sellerContactName: "HimEstates Demo Catalog",
        sellerContactPhone: "8091954311",
        sellerContactEmail: "enquiries@himestates.in",
        categoryId,
        subcategoryId,
        priceInr: prop.priceInr,
        priceNegotiability: prop.priceNegotiability,
        locationId,
        country: "India",
        state: "Himachal Pradesh",
        district: prop.district,
        city: prop.city,
        locality: prop.locality,
        fullAddress: prop.fullAddress,
        pinCode: prop.pinCode,
        latitude: prop.latitude,
        longitude: prop.longitude,
        landAreaValue: prop.landAreaValue,
        landAreaUnit: prop.landAreaUnit,
        builtUpAreaValue: prop.builtUpAreaValue,
        builtUpAreaUnit: prop.builtUpAreaUnit,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        floors: prop.floors,
        parking: prop.parking,
        furnishing: prop.furnishing,
        constructionStatus: prop.constructionStatus,
        roadConnectivity: prop.roadConnectivity,
        roadWidth: prop.roadWidth,
        waterAvailability: prop.waterAvailability,
        electricityAvailability: prop.electricityAvailability,
        categorySpecsJson: prop.categorySpecsJson,
        status: "APPROVED",
        isPublished: true,
        isFeatured: prop.isFeatured,
        approvedAt: new Date(),
        approvedById: adminUser.id,
        images: {
          create: prop.images.map((img, idx) => ({
            url: img.url,
            altText: img.alt,
            isCover: img.isCover,
            sortOrder: idx,
          })),
        },
        videos: prop.video
          ? {
              create: [
                {
                  url: prop.video.url,
                  thumbnailUrl: prop.video.url,
                  title: prop.video.title,
                  durationText: prop.video.durationText,
                  note: prop.video.note,
                  sortOrder: 0,
                },
              ],
            }
          : undefined,
        amenities: {
          create: prop.amenities.map((a) => ({
            name: a,
            slug: a.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
          })),
        },
      },
    });

    if (prop.isFeatured) {
      await prisma.featuredProperty.create({
        data: {
          propertyId: created.id,
          sortOrder: featuredOrder++,
          isActive: true,
          addedById: adminUser.id,
        },
      });
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
