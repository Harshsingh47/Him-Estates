# HimEstates – Database Planning (PostgreSQL + Prisma ORM)

## 1. Design Principles

- **Database**: PostgreSQL with Prisma ORM (`prisma/schema.prisma`).
- **Sale-Only Data Model**: No rental duration, monthly rent, deposit, or tenant entities.
- **Hierarchical Locations**: Self-referencing `Location` tree (`COUNTRY -> STATE -> DISTRICT -> CITY -> LOCALITY`) plus indexed denormalized foreign keys or string columns on `Property` for fast multi-filter queries.
- **Local Himachal Measurement Support**: `landAreaValue` (`Decimal`) + `landAreaUnit` (`AreaUnit` enum: `BIGHA`, `BISWA`, `MARLA`, `KANAL`, `ACRE`, `SQ_FT`, `SQ_M`). No forced universal Bigha-to-sqft conversion.
- **Seller Privacy Isolation**: Seller identity (`sellerId` -> `User`) and verification `PropertyDocument` rows remain strictly server-side and admin/owner accessible.

---

## 2. Core Enums

- `UserRole`: `BUYER`, `OWNER`, `AGENT`, `BUILDER`, `SUPER_ADMIN`
- `AccountStatus`: `ACTIVE`, `PENDING_VERIFICATION`, `SUSPENDED`, `DEACTIVATED`
- `PropertyStatus`: `PENDING`, `APPROVED`, `REJECTED`, `DRAFT`, `INACTIVE`, `SOLD`
- `PriceNegotiability`: `FIXED`, `NEGOTIABLE`
- `AreaUnit`: `BIGHA`, `BISWA`, `MARLA`, `KANAL`, `ACRE`, `SQ_FT`, `SQ_M`
- `FurnishingStatus`: `UNFURNISHED`, `SEMI_FURNISHED`, `FULLY_FURNISHED`, `NOT_APPLICABLE`
- `ConstructionStatus`: `READY_TO_MOVE`, `UNDER_CONSTRUCTION`, `NEW_LAUNCH`, `RESALE`, `OPEN_LAND`
- `LocationLevel`: `COUNTRY`, `STATE`, `DISTRICT`, `CITY`, `LOCALITY`
- `EnquiryStatus`: `NEW`, `CONTACTED`, `FOLLOW_UP`, `QUALIFIED`, `CLOSED`, `NOT_INTERESTED`
- `EnquiryEventType`: `ENQUIRY_INITIATED`, `WHATSAPP_OPENED`, `LEAD_CONTACTED`, `LEAD_QUALIFIED`, `DEAL_CLOSED`
- `NotificationType`: `LISTING_SUBMITTED`, `LISTING_APPROVED`, `LISTING_REJECTED`, `SYSTEM_ALERT`, `ACCOUNT_UPDATE`

---

## 3. Complete Entity Inventory (20 Core Models + Auth Support)

### 1. `User`
- `id` (UUID, PK), `email` (unique), `phone` (unique, nullable), `passwordHash`, `role` (`UserRole`), `status` (`AccountStatus`), `emailVerifiedAt`, `phoneVerifiedAt`, `lastLoginAt`, `createdAt`, `updatedAt`.
- Relations: `profile` (1:1 `UserProfile`), `agentProfile` (1:1 `AgentProfile`), `builderProfile` (1:1 `BuilderProfile`), `properties` (1:N `Property`), `favourites` (1:N `Favourite`), `notifications` (1:N `Notification`), `adminUser` (1:1 `AdminUser`), `sessions` (1:N `Session`), `auditLogs` (1:N `AuditLog`).

### 2. `UserProfile`
- `id` (PK), `userId` (unique FK -> `User`), `fullName`, `avatarUrl`, `city`, `state`, `bio`, `whatsappOptIn`, `createdAt`, `updatedAt`.

### 3. `Property`
- `id` (UUID, PK)
- `propertyCode` (unique human-readable ID, e.g., `HIM-SOL-1042`)
- `title`, `slug` (unique), `description` (Text)
- `sellerId` (FK -> `User`), `sellerType` (`OWNER | AGENT | BUILDER`)
- `categoryId` (FK -> `PropertyCategory`), `subcategoryId` (FK -> `PropertySubcategory`)
- `priceInr` (`BigInt` / `Decimal(15,2)`), `priceNegotiability` (`PriceNegotiability`)
- **Location**: `locationId` (FK -> `Location` leaf), `country`, `state`, `district`, `city`, `locality`, `fullAddress`, `pinCode`, `latitude` (`Decimal`), `longitude` (`Decimal`)
- **Area & Specs**:
  - `landAreaValue` (`Decimal(12,3)`), `landAreaUnit` (`AreaUnit`)
  - `builtUpAreaValue` (`Decimal(12,3)`), `builtUpAreaUnit` (`AreaUnit`)
  - `bedrooms`, `bathrooms`, `floors`, `parkingSpaces`
  - `furnishing` (`FurnishingStatus`), `constructionStatus` (`ConstructionStatus`)
  - `roadConnectivity`, `roadWidthFeet`, `waterAvailability`, `electricityAvailability`
  - `categorySpecsJson` (`Json` — land terrain/use/boundary, hotel rooms/restaurant/operational status)
- **Moderation & Publishing**:
  - `status` (`PropertyStatus`, default `PENDING`), `isPublished` (`Boolean`, default `false`), `isFeatured` (`Boolean`, default `false`)
  - `rejectionReason`, `approvedAt`, `approvedById`, `soldAt`, `viewsCount`, `createdAt`, `updatedAt`.
- Indexes: `[status, isPublished]`, `[categoryId, subcategoryId]`, `[district, city, locality]`, `[priceInr]`, `[isFeatured, createdAt]`.

### 4. `PropertyCategory`
- `id`, `name`, `slug` (unique), `description`, `iconName`, `displayOrder`, `isActive`, `createdAt`, `updatedAt`.
- Seeded categories: Land & Plots, Residential Properties, Villas & Cottages, Hotels & Resorts, Commercial Properties, Investment Properties.

### 5. `PropertySubcategory`
- `id`, `categoryId` (FK -> `PropertyCategory`), `name`, `slug`, `displayOrder`, `isActive`.
- Unique `[categoryId, slug]`.

### 6. `PropertyImage`
- `id`, `propertyId` (FK -> `Property`), `url`, `publicId` (storage key), `altText`, `isCover` (`Boolean`), `sortOrder`, `createdAt`.

### 7. `PropertyVideo`
- `id`, `propertyId` (FK -> `Property`), `url`, `publicId`, `thumbnailUrl`, `title`, `sortOrder`, `createdAt`.

### 8. `PropertyDocument`
- `id`, `propertyId` (FK -> `Property`), `title`, `documentType`, `url`, `publicId`, `isPrivate` (default `true`), `uploadedAt`.
- Strictly restricted to property owner and `SUPER_ADMIN`.

### 9. `PropertyAmenity`
- `id`, `propertyId` (FK -> `Property`), `name`, `slug`, `category` (e.g. `UTILITIES`, `LIFESTYLE`, `HOSPITALITY`, `ACCESS`), `iconName`.
- Unique `[propertyId, slug]` (or paired with master catalog constants).

### 10. `Location`
- `id`, `name`, `slug`, `level` (`LocationLevel`), `parentId` (nullable self-FK -> `Location`), `stateCode`, `latitude`, `longitude`, `isFeatured`, `isActive`, `displayOrder`.
- Unique `[parentId, slug, level]`.
- Seeded with India -> Himachal Pradesh -> Districts (Solan, Shimla, Kangra, Kullu, Sirmaur, Mandi, Una, Bilaspur, Hamirpur, Chamba, Kinnaur, Lahaul & Spiti) -> Cities/Localities (Kasauli, Dharamshala, McLeod Ganj, Palampur, Manali, Mashobra, Kufri, Chail, Barog, etc.).

### 11. `Enquiry` (+ `EnquiryEvent` tracking log)
- `id` (UUID, PK), `enquiryRef` (unique, e.g. `HIM-ENQ-2026-00001`)
- `propertyId` (FK -> `Property`), `buyerUserId` (nullable FK -> `User`)
- `buyerName`, `buyerPhone`, `buyerEmail`, `buyerMessage`
- `source` (`PROPERTY_DETAIL_CTA | LISTING_CARD | CONTACT_MODAL`)
- `status` (`EnquiryStatus`, default `NEW`), `whatsappTarget` (recorded business WhatsApp used), `whatsappOpenedAt` (nullable), `followUpDate` (nullable), `adminNotes` (Text), `assignedAdminId` (nullable)
- `createdAt`, `updatedAt`.
- Child `EnquiryEvent`: `id`, `enquiryId` (FK), `eventType` (`EnquiryEventType`), `metadata` (`Json`), `actorId` (nullable), `createdAt`.

### 12. `Favourite`
- `id`, `userId` (FK -> `User`), `propertyId` (FK -> `Property`), `createdAt`.
- Unique `[userId, propertyId]`.

### 13. `FeaturedProperty`
- `id`, `propertyId` (unique FK -> `Property`), `sortOrder`, `startsAt`, `endsAt`, `isActive`, `addedById`, `createdAt`.

### 14. `AgentProfile`
- `id`, `userId` (unique FK -> `User`), `agencyName`, `reraNumber`, `experienceYears`, `operatingDistricts` (`String[]`), `officeAddress`, `isVerified`, `createdAt`, `updatedAt`.

### 15. `BuilderProfile`
- `id`, `userId` (unique FK -> `User`), `companyName`, `registrationNumber`, `websiteUrl`, `establishedYear`, `operatingStates` (`String[]`), `headquartersAddress`, `description`, `isVerified`, `createdAt`, `updatedAt`.

### 16. `Notification`
- `id`, `userId` (FK -> `User`), `type` (`NotificationType`), `title`, `message`, `linkUrl`, `isRead`, `readAt`, `createdAt`.

### 17. `AdminUser` & `Role`
- `Role`: `id`, `name` (unique: `SUPER_ADMIN`, `CONTENT_MODERATOR`, `LEAD_MANAGER`), `description`, `permissions` (`Json`), `createdAt`.
- `AdminUser`: `id`, `userId` (unique FK -> `User`), `roleId` (FK -> `Role`), `isActive`, `createdAt`, `updatedAt`.

### 18. `WebsiteSettings`
- Singleton configuration row (`id = "default"`):
  - `siteName`, `tagline`, `whatsappNumber`, `supportEmail`, `supportPhone`, `officeAddress`
  - `socialLinksJson` (`Json`), `homepageBannersJson` (`Json`), `seoDefaultsJson` (`Json`), `footerContentJson` (`Json`)
  - `updatedById`, `updatedAt`.

### 19. `ContactMessage`
- `id`, `name`, `email`, `phone`, `subject`, `message`, `status` (`NEW | READ | REPLIED | ARCHIVED`), `adminNotes`, `createdAt`, `updatedAt`.

### 20. `AuditLog`
- `id`, `actorUserId` (nullable FK -> `User`), `action` (e.g., `PROPERTY_APPROVED`, `SETTINGS_UPDATED`), `entityType`, `entityId`, `beforeJson` (`Json`), `afterJson` (`Json`), `ipAddress`, `userAgent`, `createdAt`.

### Supporting Auth Models (Phase 3)
- `Session`: `id`, `userId`, `tokenHash`, `expiresAt`, `ipAddress`, `userAgent`, `createdAt`.
- `VerificationToken`: `id`, `userId`, `type` (`EMAIL_VERIFY | PASSWORD_RESET | MOBILE_OTP`), `target`, `tokenOrOtpHash`, `expiresAt`, `consumedAt`, `createdAt`.
