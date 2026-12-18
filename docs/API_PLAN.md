# HimEstates – REST API Planning

All endpoints live under `/api/*`, validate inputs with Zod, enforce rate limiting, and return a uniform JSON envelope:

```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 12, "total": 48 }
}
```

---

## 1. Public & Auth APIs

### `/api/health`
- `GET /api/health` — Database & service health probe.

### `/api/auth`
- `POST /api/auth/register` — Register Buyer, Owner, Agent, or Builder (never `SUPER_ADMIN`).
- `POST /api/auth/login` — Authenticate and set HTTP-only session cookie.
- `POST /api/auth/logout` — Revoke current session and clear cookie.
- `GET /api/auth/me` — Return current authenticated user profile & role.
- `POST /api/auth/forgot-password` — Issue time-limited reset token via email.
- `POST /api/auth/reset-password` — Validate token and update password hash.
- `POST /api/auth/verify-email` — Confirm email verification token.
- `POST /api/auth/otp/send` — Send mobile OTP (abstracted SMS provider).
- `POST /api/auth/otp/verify` — Verify mobile OTP and update `phoneVerifiedAt`.

### `/api/users`
- `GET /api/users/profile` — Fetch authenticated user's profile + role profile.
- `PATCH /api/users/profile` — Update profile details.
- `PATCH /api/users/password` — Change password while authenticated.
- `GET /api/users/notifications` — List user notifications.
- `PATCH /api/users/notifications/[id]/read` — Mark notification read.

---

## 2. Property Discovery & Seller Management APIs

### `/api/properties`
- `GET /api/properties` — Public search, filtering (`state`, `district`, `city`, `locality`, `category`, `subcategory`, `minPrice`, `maxPrice`, `minLandArea`, `maxLandArea`, `landAreaUnit`, `minBuiltUpArea`, `bedrooms`, `bathrooms`, `furnishing`, `roadConnectivity`, `constructionStatus`, `q`, `bbox` map bounds), sorting (`newest`, `price_asc`, `price_desc`, `featured`), pagination. Returns **strictly** `APPROVED` + `isPublished: true` listings using `toPublicPropertyDto` (zero seller contact data).
- `GET /api/properties/[slug]` — Public single property detail by slug or `propertyCode` + similar properties. Zero seller contact data.
- `POST /api/properties` — Authenticated seller submission (`OWNER | AGENT | BUILDER | SUPER_ADMIN`). Forces `status = 'PENDING'` (or `'DRAFT'`).
- `GET /api/properties/mine` — Authenticated user's own listings across all statuses (`PENDING`, `APPROVED`, `REJECTED`, `DRAFT`, `INACTIVE`, `SOLD`).
- `PATCH /api/properties/[id]` — Owner edits own property (resets `APPROVED` -> `PENDING` if core details change unless Super Admin; cannot self-approve).
- `DELETE /api/properties/[id]` — Owner soft-deactivates or deletes own draft/listing.

### `/api/categories`
- `GET /api/categories` — List active categories with nested subcategories and counts.

### `/api/locations`
- `GET /api/locations` — Hierarchical or filtered locations (`level`, `parentId`, `featured`).

### `/api/favourites`
- `GET /api/favourites` — Authenticated user's saved properties.
- `POST /api/favourites` — Add `{ propertyId }` to favourites.
- `DELETE /api/favourites/[propertyId]` — Remove from favourites.

### `/api/agents` & `/api/builders`
- `GET /api/agents/me` / `PUT /api/agents/me` — Manage authenticated agent profile.
- `GET /api/builders/me` / `PUT /api/builders/me` — Manage authenticated builder profile.
- `GET /api/builders` — Optional public builder showcase (without exposing private phone/email).

---

## 3. Centralized WhatsApp Enquiry & Contact APIs

### `/api/enquiries`
- `POST /api/enquiries` — Create enquiry record for a published property. Reads official WhatsApp number from `WebsiteSettings`, logs `ENQUIRY_INITIATED`, returns `{ enquiryId, enquiryRef, whatsappUrl }`.
- `PATCH /api/enquiries/[id]/track` — Record `WHATSAPP_OPENED` when buyer clicks through to WhatsApp (does not assume message delivery).

### `/api/contact`
- `POST /api/contact` — Submit general Contact Us message (`ContactMessage`), validated & rate-limited.

### `/api/settings`
- `GET /api/settings/public` — Public-safe website settings (official business WhatsApp number, support email, phone, office address, social links, homepage banners, footer content).

### `/api/uploads`
- `POST /api/uploads/sign` or `POST /api/uploads` — Authenticated, MIME-type and file-size validated media upload (images/videos/documents).

---

## 4. Super Admin APIs (`/api/admin/**` — Strictly `SUPER_ADMIN` / Authorized `AdminUser`)

- `GET /api/admin/overview` — Dashboard KPIs, property status breakdown, user role counts, enquiry funnel stats.
- `GET /api/admin/properties` — All properties with seller info, documents, and moderation filters.
- `PATCH /api/admin/properties/[id]/approve` — Approve & publish listing + notify seller + audit log.
- `PATCH /api/admin/properties/[id]/reject` — Reject with mandatory `rejectionReason` + notify seller + audit log.
- `PATCH /api/admin/properties/[id]/status` — Mark `SOLD`, `INACTIVE`, or toggle `isFeatured`.
- `PUT /api/admin/properties/[id]` — Admin full edit.
- `DELETE /api/admin/properties/[id]` — Admin delete + audit log.
- `GET /api/admin/users` — List & filter users, owners, agents, builders.
- `PATCH /api/admin/users/[id]` — Activate/deactivate account, verify agent/builder badge.
- `GET /api/admin/enquiries` — Full enquiry CRM list with filters.
- `PATCH /api/admin/enquiries/[id]` — Update enquiry status, follow-up date, internal notes, log `LEAD_CONTACTED` / `LEAD_QUALIFIED` / `DEAL_CLOSED`.
- `GET /api/admin/settings` / `PUT /api/admin/settings` — Update WhatsApp number, contact details, banners, SEO defaults, footer content.
- `POST /api/admin/categories` / `PATCH /api/admin/categories/[id]` — Manage categories & subcategories.
- `POST /api/admin/locations` / `PATCH /api/admin/locations/[id]` — Manage location hierarchy.
- `GET /api/admin/contact-messages` / `PATCH /api/admin/contact-messages/[id]` — Manage Contact Us inbox.
- `GET /api/admin/audit-logs` — Inspect immutable security & moderation audit trail.
