# HimEstates – Design System Specification

## 1. Brand Identity

- **Brand Name**: HimEstates
- **Logo Asset**: `public/images/himestates-logo.jpg` (mountain peak, residence roofline, pine silhouettes, gold swoosh, split-tone wordmark)
- **Official Tagline**: `REAL ESTATE · PROPERTY · INVESTMENTS · INTERIOR`
- **Aesthetic Direction**: Modern luxury Himalayan real estate — architectural, spacious, trustworthy, minimal, and refined.

---

## 2. Logo-Sampled Color Palette

Sampled directly from the supplied logo (`public/images/himestates-logo.jpg`):

| Token | CSS Variable | Hex Value | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Forest Green** | `--him-green-700` | `#275D50` | Primary CTAs, active states, headings accent, "HIM" wordmark match |
| Primary Hover | `--him-green-800` | `#1E493F` | Button hover, dark brand footer/header accents |
| Primary Deep | `--him-green-900` | `#16362E` | High-contrast dark emerald surfaces |
| Primary Tint | `--him-green-50` | `#EDF3F1` | Subtle icon backgrounds, active filter chips, hover fills |
| **Secondary Gold** | `--him-gold-500` | `#C09546` | "ESTATES" wordmark match, featured accents, dividers, subtle badges |
| Gold Hover / Deep | `--him-gold-600` | `#A67E36` | Subtle gold hover border/text |
| Gold Soft Tint | `--him-gold-50` | `#F9F5EC` | Very restrained highlight badges (never large gold backgrounds) |
| **Pure White** | `--him-white` | `#FFFFFF` | Cards, primary page canvas, sticky navbar |
| **Off-White Surface** | `--him-offwhite` | `#F7F8F6` | Alternating section backgrounds, subtle page backdrop |
| **Neutral Border** | `--him-border` | `#E3E7E4` | Hairline 1px borders on cards, inputs, tables |
| **Dark Text** | `--him-text-primary` | `#202521` | Headings and primary body copy |
| **Tagline Ink** | `--him-ink-black` | `#111412` | High-emphasis brand lockup text |
| **Secondary Text** | `--him-text-muted` | `#737B75` | Metadata, captions, secondary labels, locations |
| **Semantic Success** | `--him-success` | `#2A7B56` | Approved status, verified checks |
| **Semantic Warning** | `--him-warning` | `#B9832B` | Pending review status |
| **Semantic Danger** | `--him-danger` | `#B8433E` | Rejected status, validation errors |
| **Semantic Info** | `--him-info` | `#2C6E7F` | Informational notices, draft status |

### Color Usage Guardrails
- **Avoid** large gold background blocks or flashy gradients. Gold (`#C09546`) is strictly an accent color (borders, small badges, horizontal accent rules, key icons).
- Maintain at least WCAG AA contrast (`4.5:1` for normal text, `3:1` for large headings). Never place `#C09546` text directly on `#F7F8F6` for small body copy; use `#8B6828` or `#202521` for readable gold-tinted labels.

---

## 3. Typography

Loaded via `next/font/google` in `src/app/layout.js`:
- **Display / Editorial Headings (`--font-display`)**: `Playfair Display` (weights 500, 600, 700) — used for hero title, section headings, and luxury property titles.
- **UI & Body (`--font-sans`)**: `Plus Jakarta Sans` (weights 400, 500, 600, 700) — used for navigation, descriptions, forms, tables, and numeric specs.
- **Numeric Discipline**: Prices (`₹ 1.45 Cr`) and area specs (`12 Bigha`, `3,400 sq.ft`) use `font-variant-numeric: tabular-nums`.

### Type Scale
- Hero H1: `clamp(2.25rem, 4vw, 3.5rem)`, line-height `1.12`, letter-spacing `-0.02em`
- Section H2: `clamp(1.75rem, 2.5vw, 2.35rem)`, line-height `1.2`
- Card Title H3: `1.15rem`, line-height `1.35`, font-weight `600`
- Body Base: `1rem` (`16px`), line-height `1.65`
- Eyebrow / Tagline: `0.75rem` (`12px`), uppercase, letter-spacing `0.12em`, weight `600`

---

## 4. Layout, Spacing & Elevation

- **Grid System**: Bootstrap 5 container (`max-width: 1320px` on xl), responsive 12-column grid (`g-4` gutters for property cards).
- **Section Rhythm**: Generous vertical padding (`py-5` / `72px`–`96px` desktop, `48px` mobile) alternating cleanly between `#FFFFFF` and `#F7F8F6`.
- **Border Radius**:
  - Cards & Containers: `10px` (`--him-radius-md`)
  - Buttons & Inputs: `6px` (`--him-radius-sm`)
  - Pills / Status Badges: `999px` (sparingly)
- **Shadows (Subtle, Architectural)**:
  - Card Resting: `0 2px 10px rgba(32, 37, 33, 0.04)` with `1px solid #E3E7E4`
  - Card Hover: `0 12px 28px rgba(32, 37, 33, 0.08)` with subtle `translateY(-2px)` (`200ms ease`)
  - Sticky Navbar: `0 2px 14px rgba(32, 37, 33, 0.05)`

---

## 5. Reusable Design Components Inventory

| Component | Path | Purpose |
| :--- | :--- | :--- |
| `BrandLogo` | `src/components/common/BrandLogo.jsx` | Renders official HimEstates logo cleanly at header/footer/auth sizes |
| `Navbar` | `src/components/layout/Navbar.jsx` | Sticky responsive navigation with all required links + `List Your Property` CTA |
| `Footer` | `src/components/layout/Footer.jsx` | Brand lockup, categories, navigation, official WhatsApp & contact, legal links |
| `Breadcrumbs` | `src/components/layout/Breadcrumbs.jsx` | Accessible hierarchical navigation + SEO support |
| `PropertyCard` | `src/components/property/PropertyCard.jsx` | Grid & list variant card: cover photo, category pill, title, location, INR price, area, View Details |
| `PropertySearchBar` | `src/components/property/PropertySearchBar.jsx` | Hero & listing search: location, category, min price, max price |
| `PropertyFilterSidebar` | `src/components/property/PropertyFilterSidebar.jsx` | Dynamic multi-criteria filter panel (desktop sidebar + mobile offcanvas) |
| `PropertyGallery` | `src/components/property/PropertyGallery.jsx` | Main image + thumbnail strip + lightbox modal + video player tab |
| `WhatsAppEnquiryButton` | `src/components/property/WhatsAppEnquiryButton.jsx` | Centralized "Enquire About This Property" CTA routing to business WhatsApp |
| `LocationMapPreview` | `src/components/property/LocationMapPreview.jsx` | Interactive map preview (Mapbox/Google Maps with graceful fallback pin view) |
| `MultiStepListingForm` | `src/components/forms/MultiStepListingForm.jsx` | 6-step seller submission wizard with category-conditional specs & HP units |
| `SectionHeader` | `src/components/common/SectionHeader.jsx` | Eyebrow + serif heading + optional subtitle & alignment |
| `StatusBadge` | `src/components/common/StatusBadge.jsx` | Uniform badge for `PENDING`, `APPROVED`, `REJECTED`, `DRAFT`, `SOLD`, `NEW`, etc. |
| `EmptyState` / `LoadingSkeleton` | `src/components/common/` | Consistent loading placeholders and zero-result recovery states |

---

## 6. Anti-Patterns Strictly Prohibited

- No excessive multi-stop gradients or neon accents.
- No cartoon-style illustrations or emoji-heavy UI (use `lucide-react` strokes uniformly at `1.5`–`1.75` strokeWidth).
- No cramped 4–5 column dense property grids (max 3 columns on desktop `col-lg-4` for featured/listing grid so photography breathes).
- No dead/placeholder buttons — every interactive element must navigate, filter, open a modal, submit, or trigger a real action.
- No rental terminology anywhere in UI copy, filters, or badges.
