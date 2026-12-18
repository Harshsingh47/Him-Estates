# HimEstates – Coding Conventions & Engineering Standards

## 1. Language & Module Standards

- **JavaScript (ES2022+)**: Use plain `.js` and `.jsx` files (no TypeScript unless an unmistakable technical blocker arises).
- **JSDoc Types**: Document function signatures, service inputs/outputs, and Prisma helper return shapes using JSDoc comments so editors and reviewers have full clarity.
- **Path Aliases**: Configure `@/*` -> `./src/*` in `jsconfig.json`. Avoid deep relative imports (`../../../`).

## 2. Next.js App Router Boundaries

- **Server Components by Default**: Pages (`page.js`) and layouts (`layout.js`) are Server Components unless they require client state or browser APIs.
- **Client Components (`'use client'`)**: Keep client boundaries small and leaf-level (forms, filter controls, image gallery, interactive map, WhatsApp button).
- **Server-Only Code**: Database access (`prisma`), secret keys, password hashing, and token signing live strictly under `src/server/`. Never import `src/server/**` inside `'use client'` files.

## 3. Styling Rules

- **Bootstrap 5 + Brand CSS**:
  - Import Bootstrap 5 CSS in root layout for grid (`container`, `row`, `col-*`), spacing (`py-*`, `mb-*`, `g-*`), display utilities, and offcanvas/modal structure.
  - Do not fight Bootstrap with heavy `!important` overrides; override Bootstrap theme variables cleanly in `src/styles/tokens.css` and author custom brand classes prefixed with `.him-*` (e.g., `.him-card`, `.him-btn-primary`, `.him-navbar`).
  - Avoid inline `style={{ ... }}` except for dynamic runtime values (e.g., aspect ratios or dynamic map heights).

## 4. API & Validation Standards

- **Consistent JSON Envelope**:
  - Success: `{ "success": true, "data": ..., "meta": { ... } }`
  - Error: `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }`
- **Input Validation**: Validate every `POST`, `PATCH`, `PUT`, and query parameter using Zod schemas in `src/lib/validators/`.
- **Error Handling**: Catch Prisma known errors (`P2002` unique conflict, `P2025` record not found) in a central API error handler (`src/server/http/errorHandler.js`) and never leak stack traces or SQL errors to clients.

## 5. Business & Security Invariants

1. **No Rental Features**: Code reviews and tests must reject any rental fields, routes, or UI copy.
2. **Seller Privacy**: Public API DTOs (`toPublicPropertyDto`) must strip `sellerId`, `seller.email`, `seller.phone`, `documents`, and `adminNotes`.
3. **Centralized WhatsApp**: Always resolve WhatsApp recipient from `WebsiteSettings.whatsappNumber`. Never fall back to a property owner's phone number.
4. **Moderation Integrity**: Public property queries must always filter `status = 'APPROVED'` and `isPublished = true`. Normal users cannot pass `status: 'APPROVED'` on create or update.
5. **Local Area Units**: Store exact `landAreaValue` + `landAreaUnit` (`BIGHA`, `BISWA`, `MARLA`, `KANAL`, `ACRE`, `SQ_FT`, `SQ_M`). Never force-convert Bigha into sq.ft assuming a universal Himachal ratio because Bigha varies by district/tehsil; display the seller's unit faithfully and optionally keep `areaSqFtNormalized` only when entered in standard units (`SQ_FT`, `SQ_M`, `ACRE`).

## 6. Git & Documentation Hygiene

- Update `DEVELOPMENT_PROGRESS.md` at the completion of every phase.
- Preserve existing comments and documentation when modifying files.
- Never commit `.env`, `.env.local`, credentials, or private media assets.
