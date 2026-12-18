# HimEstates – Production Operations, Security & Engineering Runbook

## 1. Security Controls Overview

| Area | Implementation | Location |
| :--- | :--- | :--- |
| **Authentication** | `bcryptjs` password hashing, SHA-256 hashed opaque session tokens in DB (`Session`), `httpOnly` + `sameSite: lax` + `secure` cookies, email/reset token consumption, mobile OTP | `backend/src/auth/*`, `backend/src/routes/auth.js` |
| **Authorization (RBAC)** | Strict `requireAuth`, `requireRoles`, `requireSuperAdmin` middleware, ownership verification on `/api/properties/mine` and `PATCH/DELETE /api/properties/:slug`, role escalation & self-approval blocked | `backend/src/middleware/auth.js`, `backend/src/routes/admin.js` |
| **Origin / CSRF Guard** | `cors()` allowlist + `originGuard()` validating `Origin` on mutating requests (`POST/PUT/PATCH/DELETE`), plus `SameSite=Lax` cookies | `backend/src/middleware/originGuard.js`, `backend/src/server.js` |
| **Input Validation** | Strict `zod` schemas across Auth, Enquiry, Admin, and Property Create/Update mutations (`createPropertySchema`, `updatePropertySchema`) | `backend/src/validators/*` |
| **Database Transactions** | Atomic `prisma.$transaction(...)` blocks for user registration + verification token, property submission + seller provisioning + notification, admin approve/reject/status transitions, and OTP/password resets | `backend/src/services/propertyService.js`, `backend/src/routes/admin.js`, `backend/src/routes/auth.js` |
| **API Rate Limiting** | Per-IP sliding-window buckets on auth (`15–20/min`), OTP (`5–10/min`), contact (`10/min`), enquiries (`30/min`), uploads (`25/min`), plus global baseline `/api` limit (`240/min`) emitting `X-RateLimit-*` headers | `backend/src/middleware/rateLimit.js`, `backend/src/server.js` |
| **Error Handling** | Centralized `errorHandler` sanitizing `ZodError`, Prisma (`P2002`/`P2025`/`P2003`), Multer (`LIMIT_FILE_SIZE`), and returning structured errors with `requestId` without leaking stack traces | `backend/src/http/errorHandler.js` |
| **Seller Privacy** | Public property APIs strictly omit `sellerContactPhone`, `sellerContactEmail`, `sellerId`, and private `documents`; all WhatsApp enquiries route dynamically via `WebsiteSettings.whatsappNumber` | `backend/src/repositories/propertyRepository.js`, `backend/src/services/enquiryService.js` |

---

## 2. Secret Management & Rotation
- **Never commit** `.env`, `.env.local`, or `.vercel` artifacts (`.gitignore` excludes all local env files while keeping `.env.example`).
- Production environment variables are stored encrypted inside **Vercel Environment Variables** for `him-estates` (frontend) and `him-estates-backend` (backend).
- **Rotation Procedure**:
  1. Generate a new 32+ byte cryptographic secret (`openssl rand -hex 32`) for `AUTH_SECRET` or `CSRF_SECRET`, or rotate the Neon database password inside the Neon console.
  2. Update the variable in Vercel (`vercel env add <KEY> production` or Project Settings -> Environment Variables).
  3. Trigger a fresh production deployment for `him-estates-backend`.
  4. If rotating DB credentials or compromising an account, revoke active rows in `Session` (`DELETE FROM "Session";` or per-user).

---

## 3. Dependency Scanning
- Run locally across both packages:
  ```bash
  npm run audit
  ```
- GitHub Actions (`.github/workflows/ci.yml`) runs `npm audit` on every push and pull request to `main`.
- **Current Known Advisory Note**: `frontend` has `0` advisories. `backend` reports `4` `high` advisories exclusively inside `prisma` CLI transitive `@prisma/config` (`deepmerge-ts` / `effect`), which are build/CLI-only and do not run inside Express runtime handlers (remediation requires breaking upgrade to Prisma v7).

---

## 4. Database Migrations (Neon PostgreSQL + Prisma)
- **Check migration status**:
  ```bash
  npm run db:migrate:status
  ```
- **Apply pending migrations in production**:
  ```bash
  npm run db:migrate:deploy
  ```
- **Never run `prisma migrate dev` or `prisma db push --force-reset` against production.** Always generate a SQL migration in development (`npm run db:migrate`) and commit `backend/prisma/migrations/*` before deploying.

---

## 5. Application Monitoring & Request Logging
- **Request Logging (`requestLogger.js`)**: Attaches `X-Request-Id` to every response and emits structured JSON logs (`timestamp`, `requestId`, `method`, `path`, `status`, `durationMs`, `userId`).
- **Health Check Endpoint**: `GET https://him-estates-backend.vercel.app/api/health` verifies live Neon PostgreSQL connectivity (`SELECT 1`), returning `dbLatencyMs`, `uptimeSeconds`, and `memoryRssMb`.
- **Admin Monitoring Endpoint**: `GET /api/admin/monitoring` (requires `SUPER_ADMIN` session) reports live 2xx/4xx/5xx counts, slow requests (`>1000ms`), rate-limit hits, recent 5xx errors, and environment readiness flags.
- **Vercel Logs**: Inspect production traces/errors via Vercel MCP (`get_runtime_errors` / `get_runtime_logs`) or `vercel logs`.

---

## 6. Automated Testing, Security Testing & Performance Testing
- **Unit, Zod Validation & Middleware Tests** (no DB required):
  ```bash
  node backend/tests/verify-unit.mjs
  ```
- **Comprehensive End-to-End, Security & Performance Suite** (against Neon DB):
  ```bash
  npm test
  ```
  Covers unit validation, authentication/RBAC, atomic transaction flows, SQLi/XSS input checks, seller privacy isolation, untrusted origin `403`, invalid file upload `400`, `429` rate limiting, and concurrent p95 latency benchmarks.
- **WhatsApp Flow Suite**:
  ```bash
  npm --prefix backend run test:phase5
  ```

---

## 7. Backup & Recovery Strategy (Neon PostgreSQL)
1. **Point-in-Time Recovery (PITR) & Snapshots (Neon)**:
   - Neon continuously retains WAL history (check retention window on current Neon plan) and supports instant branching (`create_branch`) / point-in-time restore without touching live `main`.
2. **Logical SQL Backup (`pg_dump`)**:
   - Before major schema migrations or bulk admin imports, export a compressed logical backup using `DIRECT_URL` (non-pooler endpoint):
     ```bash
     pg_dump "$DIRECT_URL" --format=custom --no-owner --no-acl -f "himestates_backup_$(date +%Y%m%d_%H%M).dump"
     ```
3. **Recovery Test / Restore**:
   - Create a separate Neon branch from timestamp or restore `pg_dump` into a staging Neon branch first (`pg_restore --clean --if-exists -d "$STAGING_DIRECT_URL" backup.dump`), verify row counts & health check, then swap `DATABASE_URL`/`DIRECT_URL` or promote branch.

---

## 8. Deployment Pipeline & Rollback Strategy
- **CI/CD Pipeline**: Pushing to `main` runs `.github/workflows/ci.yml` (`frontend` ESLint + `next build` + `npm audit`, `backend` `prisma validate` + syntax checks + `verify-unit.mjs`) while Vercel deploys `frontend` (`bom1`) and `backend` (`sin1`) from their root directories.
- **Application Rollback (Instant, <30s)**:
  - On Vercel: `vercel rollback <previous-deployment-url>` or **Deployments -> Instant Rollback** in the Vercel dashboard for either `him-estates` or `him-estates-backend`.
- **Source Code Rollback**:
  - `git revert <bad-commit-sha>` -> push to `main` so Vercel automatically builds the clean commit without rewriting git history.
- **Database Migration Rollback**:
  - Prefer **forward-fix migrations** over destructive down-migrations. If an emergency rollback is necessary, restore a Neon PITR branch to the pre-migration timestamp and point `DATABASE_URL` to the restored branch endpoint.

---

## 9. Accessibility & Mobile Checklist
- Keyboard-accessible **Skip to main content** link (`.him-skip-link`) targeting `#main-content` (`<main>`).
- Muted foreground contrast upgraded (`#5C645E` on `#FFFFFF` and `#F7F8F6`, meeting WCAG AA `>= 4.5:1`).
- Icon-only controls include explicit `aria-label` attributes (`Sign Out`, mobile menu toggle, modal drawers).
- `@media (prefers-reduced-motion: reduce)` honored globally in `globals.css`.
- Mobile touch targets (`min-height: 44px` on `<768px`) and `overflow-x: clip` prevent horizontal overflow on 360px+ viewports.
