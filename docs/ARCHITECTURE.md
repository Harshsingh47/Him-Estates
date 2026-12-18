# HimEstates – Project Architecture Document

## 1. Executive Summary

**HimEstates** is a sale-only luxury and investment real estate marketplace initially focused on Himachal Pradesh, India (Solan, Shimla, Kasauli, Dharamshala, Manali, Kullu, and nearby Himalayan destinations), designed with scalable architecture for pan-India expansion.

### Core Business Rules
1. **Sale-Only Marketplace**: Supports Land & Plots, Residential Properties, Villas & Cottages, Hotels & Resorts, Commercial Properties, and Investment Properties. Rental listings, PG accommodation, room rentals, tenant searches, and rental management features are strictly excluded.
2. **Centralized WhatsApp Enquiry Routing**: Buyers NEVER receive seller phone numbers, email addresses, or direct contact channels. Every property enquiry creates a tracked lead record and routes the buyer exclusively to the official HimEstates WhatsApp business number configured by the Super Admin in `WebsiteSettings`.
3. **Moderated Listing Workflow**: All properties submitted by Owners, Agents/Brokers, or Builders/Developers enter with `PENDING` status (or `DRAFT` if saved unfinished) and require Super Admin review and approval (`APPROVED`) before public visibility.

---

## 2. Technology Stack & Decoupled Two-Directory Architecture

HimEstates separates frontend and backend into dedicated top-level directories for clean separation of concerns, independent deployment, and zero secret exposure in frontend code:

- **Frontend (`frontend/`)**: Next.js (App Router), React, JavaScript (`.js`/`.jsx`), Bootstrap 5, custom modular CSS (`frontend/src/styles/`), and `lucide-react` icons. Communicates exclusively with the Backend REST API (`BACKEND_API_URL` / `NEXT_PUBLIC_API_URL`). Contains zero database credentials or ORM code.
- **Backend (`backend/`)**: Standalone Node.js + Express 5 REST API server (`backend/src/`), Zod input validation, Prisma ORM (`backend/prisma/schema.prisma`), Neon PostgreSQL, Helmet + CORS + rate limiting, HTTP-only session authentication, and media upload handling.
- **Database**: Neon PostgreSQL (`himestates`) managed through Prisma ORM migrations and seeders in `backend/prisma/`.
- **Media Storage**: Provider-abstracted upload service (`backend/src/storage/uploadService.js`) supporting Cloudinary or local validated storage.

---

## 3. Complete Folder Architecture

```text
him-estates/
├── .gitignore
├── package.json                     # Workspace scripts (dev:backend, dev:frontend, test:backend, etc.)
├── DEVELOPMENT_PROGRESS.md          # Phase-by-phase progress & verification log
├── docs/                            # Blueprint & technical documentation
│   ├── ARCHITECTURE.md
│   ├── DATABASE_PLAN.md
│   ├── API_PLAN.md
│   ├── DESIGN_SYSTEM.md
│   ├── CONVENTIONS.md
│   └── ROADMAP.md
├── frontend/                        # Next.js App Router Storefront, Dashboard & Admin UI
│   ├── .env.example
│   ├── .env.local                   # BACKEND_API_URL / NEXT_PUBLIC_API_URL
│   ├── eslint.config.mjs
│   ├── jsconfig.json
│   ├── next.config.mjs              # Image domains + /api & /uploads proxy rewrites
│   ├── package.json
│   ├── public/images/               # Official logo + property photography
│   └── src/
│       ├── app/                     # App Router pages (/, /properties, /properties/[slug], /list-property, /about, /contact, /faq, legal, Phase 3 /dashboard, Phase 4 /admin)
│       ├── components/              # Reusable UI components (layout, common, property, forms)
│       ├── lib/                     # api.js, constants.js, formatters.js, whatsapp.js, sample-data.js
│       └── styles/                  # tokens.css, components.css
└── backend/                         # Express 5 + Prisma REST API Server
    ├── .env.example
    ├── .env                         # DATABASE_URL, DIRECT_URL, AUTH_SECRET, PORT=5000
    ├── package.json
    ├── prisma/
    │   ├── schema.prisma            # PostgreSQL + Prisma 20+ models
    │   ├── migrations/              # Versioned SQL migrations
    │   └── seed.cjs                 # Himachal locations, categories, settings, sample listings
    ├── public/uploads/              # Local media storage fallback
    ├── src/
    │   ├── server.js                # Express app bootstrap, CORS, Helmet, cookies, routes
    │   ├── db/prisma.js             # Singleton PrismaClient
    │   ├── auth/                    # password.js, session.js
    │   ├── middleware/              # auth.js (RBAC), rateLimit.js
    │   ├── http/                    # response.js, errorHandler.js
    │   ├── security/                # auditLog.js
    │   ├── validators/              # Zod request schemas
    │   ├── repositories/            # propertyRepository.js (toPublicPropertyDto), settingsRepository.js
    │   ├── services/                # propertyService.js, enquiryService.js
    │   ├── storage/                 # uploadService.js
    │   └── routes/                  # health, auth, users, properties, categories, locations, enquiries, favourites, agents, builders, settings, contact, uploads, admin
    └── tests/
        ├── verify-phase2.mjs        # Neon DB & invariant verification
        └── verify-api.mjs           # Live Express API & privacy/RBAC verification
```

---

## 4. Layered Backend Request Flow

1. **Security Middleware (`backend/src/server.js`)**: Helmet headers, strict CORS (`FRONTEND_URL`, `credentials: true`), cookie-parser, JSON body size cap (`2mb`).
2. **Route & Guards (`backend/src/routes/*.js`)**:
   - Applies `rateLimit(...)` (`backend/src/middleware/rateLimit.js`).
   - Verifies session cookie & RBAC role (`requireAuth`, `requireRoles`, `requireSuperAdmin` in `backend/src/middleware/auth.js`).
   - Validates request input with Zod (`backend/src/validators/`).
3. **Service & Repository Layer (`backend/src/services/`, `backend/src/repositories/`)**:
   - Enforces domain invariants (sale-only, sellers cannot approve own listings, enquiries route exclusively to `WebsiteSettings.whatsappNumber`).
   - Public endpoints serialize exclusively via `toPublicPropertyDto`, stripping all seller private info (`sellerId`, `sellerContactPhone`, `sellerContactEmail`, `documents`, `adminNotes`).
   - Writes `AuditLog` entries for sensitive mutations.

---

## 5. WhatsApp Centralization & Lead Lifecycle Architecture

1. Buyer clicks **"Enquire About This Property"** on `/properties/[slug]`.
2. Frontend calls `POST /api/enquiries` on `backend/`.
3. Backend:
   - Verifies property exists and is `APPROVED` + `isPublished`.
   - Generates unique enquiry reference (e.g., `HIM-ENQ-2026-...`).
   - Creates `Enquiry` (`NEW`) and `EnquiryEvent` (`ENQUIRY_INITIATED`).
   - Reads official WhatsApp number from `WebsiteSettings` (never from property owner/agent).
   - Returns `{ enquiryId, enquiryRef, whatsappUrl }` with prefilled message containing Property Title, Property ID, Location, Price, Website Link, and Enquiry Ref.
4. Frontend opens `whatsappUrl` in a new tab/window and fires `PATCH /api/enquiries/:id/track` with `WHATSAPP_OPENED`.
5. Admin manages progression (`LEAD_CONTACTED`, `LEAD_QUALIFIED`, `DEAL_CLOSED`) and status (`NEW` -> `CONTACTED` -> `FOLLOW_UP` -> `QUALIFIED` -> `CLOSED` / `NOT_INTERESTED`) in Phase 4 Admin CRM.
