# TRX Hemp Co. v2 — Full-Stack Storefront & Staff/POS Dashboard

Brand-new **Next.js 15 (App Router)** full-stack rebuild for **https://trxhempco.com/** (4518 Walzem Rd, San Antonio, TX 78218), resolving every audit finding from the legacy site and shipping both the public storefront and an authenticated **Staff & POS Admin Dashboard (`/admin`)**.

## Key Upgrades Over v1
- **Zero blank SSR / `opacity: 0` traps:** Real HTML content renders immediately inside `<main>` on every route with zero root-level `<Suspense>` skeletons.
- **Live pricing, stock & photography:** 14 curated products across 4 active departments (`Edibles`, `Drinks`, `Botanical Hemp`, `Accessories`) with studio imagery, transparent retail pricing, stock badges, and dedicated SEO Product Detail Pages (`/menu/[slug]`).
- **ISO/IEC 17025 COA Lab Reports Hub (`/lab-reports`):** Every consumable item links directly to a searchable, printable batch Certificate of Analysis summary.
- **Texas 2026 Compliance Copy:** Removes all "vapes" and Delta-8 references, displays explicit 21+ government ID disclosures aligned with Texas DSHS 25 TAC Chapter 300, adds a finalized `/returns` policy, and removes every draft banner and leaked file path (`lib/site.ts`, `lib/rewards.ts`).
- **Guest Pickup Checkout (`/checkout`):** No forced login, real 30-min Central Time pickup windows, and working browser geolocation drive-time estimation (`Permissions-Policy: geolocation=(self)`).
- **Unified Loyalty Wallet (`/account`) + QR Check-In:** Eliminates the external `trx-hemp-pos.vercel.app` redirect; adds points progress, SVG QR check-in code, referral copy, and 1-click reorder.
- **Staff & POS Admin Portal (`/admin`):** Manage pickup orders (one-click `Picked Up` awards loyalty points idempotently), inline inventory/pricing editing, COA publishing, live announcements (guarded against out-of-stock categories), loyalty adjustments, and 21+ drop-alert subscribers.
- **Technical SEO & Security Hardening:** Single-hop `308` `www` → apex redirect (`vercel.json`), strict CSP, HSTS preload, `favicon.ico` (`200 OK`), `/api/auth/me` returning HTTP `200` (no `401` console error noise), dynamic `sitemap.xml`, unique per-route Open Graph tags, canonical URLs, and enriched JSON-LD (`Store`, `ItemList`, `Product`, `BreadcrumbList`, `FAQPage`).

## Local Development

```bash
npm install
npm run dev
```

Default seeded local credentials (override via environment variables in production):
- **Staff Admin (`/admin/login`):** `staff@trxhempco.com` / `TrxAdmin2026!`
- **Demo Loyalty Member (`/account/login`):** `guest@trxhempco.com` / `TrxGuest2026!`

## Production Build & Checks

```bash
npm run typecheck
npm run lint
npm run build
PORT=3000 npm run start
```

## Vercel Deployment & Environment Variables

Set these variables in **Vercel Project Settings → Environment Variables**:

| Variable | Required | Purpose |
|---|---|---|
| `SESSION_SECRET` | **Yes** | Random 32+ byte secret for HMAC-SHA256 `httpOnly` session cookies |
| `ADMIN_EMAIL` | **Yes** | Staff admin login email for `/admin` |
| `ADMIN_PASSWORD` | **Yes** | Strong staff admin password |
| `NEXT_PUBLIC_STORE_UNIT` | Optional | Plaza suite/unit number (e.g. `Unit 4`) appended to address & JSON-LD |
| `TRX_POS_API_URL` | Optional | External POS JSON endpoint merged by `src/lib/pos-adapter.ts` |
| `TRX_POS_API_KEY` | Optional | Bearer token for `TRX_POS_API_URL` |
| `DATABASE_URL` | Optional | Postgres connection string when migrating from JSON store to `db/schema.sql` |

> **Storage Note:** The default persistent store writes atomically to `data/trx-store.json` (and automatically falls back to `/tmp/trx-store.json` on read-only serverless filesystems). For multi-region persistence in production, attach **Neon / Vercel Postgres** using the schema in `db/schema.sql`.

## Post-Launch DNS & Compliance Checklist
1. **Domain redirect:** Confirm `www.trxhempco.com` returns a single-hop `308` to `https://trxhempco.com` in Vercel Domains (`vercel.json` is preconfigured).
2. **Email auth (DNS):** Add a `_dmarc.trxhempco.com` TXT record (`v=DMARC1; p=quarantine; rua=mailto:dmarc@trxhempco.com; adkim=r; aspf=r`), verify DKIM for PrivateEmail, and add a `CAA` record.
3. **Google Search Console:** Resubmit `https://trxhempco.com/sitemap.xml` after deploy.
4. **Legal & Regulatory Sign-Off:** Have Texas hemp compliance counsel review final `/privacy`, `/terms`, `/returns`, and attached PDF lab certificates before switching live traffic.
