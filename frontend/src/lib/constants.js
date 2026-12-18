export const BRAND = {
  name: "HimEstates",
  tagline: "REAL ESTATE · PROPERTY · INVESTMENTS · INTERIOR",
  logoPath: "/images/himestates-logo.jpg",
};

/**
 * Default business settings used during Phase 1 storefront build.
 * Replaced dynamically by WebsiteSettings from PostgreSQL in Phase 2/4.
 */
export const OFFICIAL_SETTINGS = {
  whatsappNumber: "918091954311",
  whatsappDisplay: "+91 80919 54311",
  supportEmail: "enquiries@himestates.in",
  supportPhone: "+91 98160 54321",
  officeAddress: "The Mall Road, Near Chambaghat Ridge, Solan, Himachal Pradesh 173212",
  officeHours: "Monday – Saturday, 9:30 AM – 6:30 PM IST",
  socialLinks: {
    instagram: "https://instagram.com/himestates",
    facebook: "https://facebook.com/himestates",
    linkedin: "https://linkedin.com/company/himestates",
    youtube: "https://youtube.com/@himestates",
  },
};

export const PROPERTY_CATEGORIES = [
  {
    slug: "land-plots",
    name: "Land & Plots",
    shortName: "Land & Plots",
    description: "Residential plots, orchard tracts, agricultural holdings, and scenic ridge parcels.",
    icon: "Mountain",
    subcategories: [
      "Residential land",
      "Commercial land",
      "Agricultural land",
      "Investment plots",
      "Orchard land",
    ],
  },
  {
    slug: "residential",
    name: "Residential Properties",
    shortName: "Residential",
    description: "Independent mountain homes, modern hillside apartments, and private farmhouses.",
    icon: "Home",
    subcategories: [
      "Independent houses",
      "Apartments",
      "Farmhouses",
      "Luxury homes",
    ],
  },
  {
    slug: "villas-cottages",
    name: "Villas & Cottages",
    shortName: "Villas & Cottages",
    description: "Bespoke cedarwood cottages, luxury ridge villas, and private holiday bungalows.",
    icon: "Trees",
    subcategories: [
      "Luxury villas",
      "Mountain cottages",
      "Holiday homes",
      "Premium bungalows",
    ],
  },
  {
    slug: "hotels-resorts",
    name: "Hotels & Resorts",
    shortName: "Hotels & Resorts",
    description: "Turnkey boutique hotels, mountain resorts, and serene hill-station guesthouses.",
    icon: "Building2",
    subcategories: [
      "Hotels",
      "Resorts",
      "Guesthouses",
      "Boutique hotels",
      "Hospitality investment properties",
    ],
  },
  {
    slug: "commercial",
    name: "Commercial Properties",
    shortName: "Commercial",
    description: "High-visibility retail shops, office floors, and modern commercial complexes.",
    icon: "Briefcase",
    subcategories: [
      "Shops",
      "Commercial buildings",
      "Offices",
      "Commercial complexes",
    ],
  },
  {
    slug: "investment",
    name: "Investment Properties",
    shortName: "Investment",
    description: "Private estates, hospitality assets, and high-appreciation Himalayan opportunities.",
    icon: "TrendingUp",
    subcategories: [
      "Estates",
      "Hospitality businesses",
      "Income-generating properties",
      "Other investment opportunities",
    ],
  },
];

export const FEATURED_LOCATIONS = [
  {
    slug: "solan",
    name: "Solan",
    district: "Solan",
    subtitle: "Pine ridges, orchard estates & hillside plots",
    elevation: "1,500m",
    countLabel: "Curated Plots & Villas",
  },
  {
    slug: "shimla",
    name: "Shimla",
    district: "Shimla",
    subtitle: "Heritage cottages, Mashobra estates & city retail",
    elevation: "2,200m",
    countLabel: "Heritage & Luxury Homes",
  },
  {
    slug: "kasauli",
    name: "Kasauli",
    district: "Solan",
    subtitle: "Private deodar villas & serene weekend retreats",
    elevation: "1,927m",
    countLabel: "Signature Hill Villas",
  },
  {
    slug: "dharamshala",
    name: "Dharamshala",
    district: "Kangra",
    subtitle: "Dhauladhar-facing residences & boutique hospitality",
    elevation: "1,457m",
    countLabel: "Residences & Resorts",
  },
  {
    slug: "manali",
    name: "Manali",
    district: "Kullu",
    subtitle: "Snow-view boutique hotels, cottages & orchards",
    elevation: "2,050m",
    countLabel: "Hospitality & Cottages",
  },
  {
    slug: "kullu",
    name: "Kullu",
    district: "Kullu",
    subtitle: "River-valley estates, apple orchards & farmhouses",
    elevation: "1,279m",
    countLabel: "Orchards & Valley Estates",
  },
];

export const HIMACHAL_DISTRICTS = [
  "Solan",
  "Shimla",
  "Kangra",
  "Kullu",
  "Sirmaur",
  "Mandi",
  "Chamba",
  "Una",
  "Bilaspur",
  "Hamirpur",
  "Kinnaur",
];

export const INDIA_STATES = [
  "Himachal Pradesh",
  "Uttarakhand",
  "Punjab",
  "Chandigarh",
  "Haryana",
  "Delhi NCR",
  "Maharashtra",
  "Karnataka",
];

export const AREA_UNITS = [
  { value: "Bigha", label: "Bigha" },
  { value: "Biswa", label: "Biswa" },
  { value: "Marla", label: "Marla" },
  { value: "Kanal", label: "Kanal" },
  { value: "Acre", label: "Acre" },
  { value: "Sq. Ft.", label: "Square Feet (Sq. Ft.)" },
  { value: "Sq. M.", label: "Square Metres (Sq. M.)" },
];

export const PRICE_BRACKETS = [
  { label: "Any", value: "" },
  { label: "₹ 25 Lakhs", value: "2500000" },
  { label: "₹ 50 Lakhs", value: "5000000" },
  { label: "₹ 75 Lakhs", value: "7500000" },
  { label: "₹ 1 Crore", value: "10000000" },
  { label: "₹ 2 Crore", value: "20000000" },
  { label: "₹ 3.5 Crore", value: "35000000" },
  { label: "₹ 5 Crore", value: "50000000" },
  { label: "₹ 10 Crore", value: "100000000" },
  { label: "₹ 20 Crore+", value: "200000000" },
];

export const FURNISHING_OPTIONS = [
  "Unfurnished",
  "Semi-Furnished",
  "Fully Furnished",
];

export const ROAD_CONNECTIVITY_OPTIONS = [
  "Paved Highway / NH Frontage",
  "Blacktopped Link Road",
  "Concrete / Motorable Road",
  "Private Approach Road",
];

export const PROPERTY_STATUS_OPTIONS = [
  "Ready to Move",
  "Under Construction",
  "New Launch",
  "Resale",
  "Freehold Open Land",
];

export const SELLER_TYPES = ["Owner", "Agent", "Broker", "Builder"];
