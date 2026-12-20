# Legacy site audit — Heart United Foundation

Scope: every source, public, script, config, README and docs file, searched with `rg`. `node_modules`, `bun.lock` and the generated route tree were excluded.
Search terms: `Free Hearts`, `FreeHearts`, `freehearts`, `free-hearts`, `Heartbeat`, `Bright Hearts`, `FH`, `fh_`, `fh-`, `1603482508034636`, `stripe-hub`, `stripe-heartunited`, `livraria`, `pay.free…`, plus every remote host and every storage key.

This audit's own scanning and local tests made no network requests to tracking or payment backends, and no secret values were read or listed. No payment and no Meta/UTMify event was triggered. Separately, an independent review confirmed over public HTTP that the live homepage serves JSON-LD on the new domain, that the live sitemap has 102 absolute URLs on the new host, and visually inspected the 3 logo assets in a browser.

## Fixes (before → after)

| File | Before | After |
|---|---|---|
| `src/config/brand.ts` | `domain: "https://freeheartsfoundation.org"` | `domain: "https://www.heartunitedfoundation.org"` |
| `src/routes/__root.tsx` | JSON-LD `url`/`logo` used the old domain (via brand); no `og:site_name` | uses the new domain; `og:site_name` = brand name |
| `src/routes/campaigns.$id.tsx` | `og:image`/`twitter:image` on the old domain; no canonical or `og:url` | new domain; canonical + `og:url` self-referencing |
| `src/routes/blog.$slug.tsx` | same as above | same fix |
| `src/routes/index.tsx` | no canonical or `og:url` | canonical + `og:url` = `https://www.heartunitedfoundation.org/` |
| `scripts/generate-sitemap.ts` | base `process.env.SITE_URL ?? ""`, which gave relative `<loc>/…</loc>` | `SITE_URL` or `brand.domain`; the override is validated — only the canonical Heart United origin over HTTPS is accepted (apex is normalized to www); any other origin, protocol, credentials, port, path or query aborts generation with a clear error before any file write |
| `public/sitemap.xml` | 102 relative URLs | regenerated: 102 absolute `https://www.heartunitedfoundation.org/…` URLs |
| `public/robots.txt` | no sitemap line | adds `Sitemap: https://www.heartunitedfoundation.org/sitemap.xml` |
| `src/lib/presence.ts` | keys `fh_csid`, `fh_csid_tabs`, `fh_tab_id` | `hu_csid`, `hu_csid_tabs`, `hu_tab_id`, with a one-time migration |
| `src/i18n/LanguageProvider.tsx` | `fh-lang` | `hu-lang`, migrated |
| `src/i18n/engine.ts` | `fh-i18n4-<lang>` | `hu-i18n4-<lang>`, migrated |
| `src/lib/cache-buster.ts` | `fh-build-id`; purged `fh-i18n*` | `hu-build-id`, migrated; purges `hu-i18n*` and `fh-i18n*` |
| `src/lib/storage-migrate.ts` | — | new: `migrateKey(storage, old, new)` |
| `src/components/site/DonationModal.tsx` | demo payment modal, 0 imports | **removed** (`rg DonationModal` → no references) |
| `src/services/checkout.ts` | dead `CheckoutPayload`, `PendingDonation`, `saveLocally`, `readPendingDonation` | removed; `clearPendingDonation` kept because the return pages still call it |

### Storage migration (no data loss)

`migrateKey` copies the old value unchanged into the new key, but only if the new key is empty, and then deletes the old key. It never throws.

- The csid value itself (`csid_<uuid>`) is unchanged, so checkout attribution keeps the same id.
- `hu_first_touch_v1` (UTMs) was already a Heart United name and is untouched.
- Stripe metadata, `campaign_id` (`cmp_…`) and the Stripe account were not changed.

## Verification

- **vitest: 46/46 pass.** 37 existing tests, plus 9 in `src/test/legacy-migration.test.ts` (6 storage/domain, 3 sitemap-guard tests that run the generator in an isolated process):
  - The old value is moved unchanged and the old key removed.
  - An existing new value is never overwritten.
  - Nothing happens when nothing is stored, and broken or missing storage is tolerated.
  - `brand.domain` is the www origin.
  - Every sitemap `<loc>` is absolute Heart United.
  - `robots.txt` has the sitemap line.
  - The generator rejects a legacy `SITE_URL` without touching `public/sitemap.xml`, rejects non-HTTPS/credentials/port/path/query/foreign origins, and accepts the apex, normalizing it to the www canonical origin.
- **Browser (local preview, Meta, geo and checkout intercepted):**
  - Campaign page: canonical, `og:url` and `og:image` all on `https://www.heartunitedfoundation.org/…`; the JSON-LD `url` is the new domain.
  - A legacy `fh_csid` (`csid_legacy123`) and `fh-lang` were seeded. Checkout sent `csid: csid_legacy123`. Afterwards `fh_csid` and `fh-lang` were gone, and `hu_csid` and `hu-lang` held the same values.
  - `/sitemap.xml` is served with absolute URLs.
- `tsgo --noEmit` OK; `VERCEL=1 bun run build` exit 0, re-run after the final change.

## Remaining references, classified

| Reference | Where | Class |
|---|---|---|
| `fh_csid`, `fh_csid_tabs`, `fh_tab_id`, `fh-lang`, `fh-i18n4-*`, `fh-i18n-*`, `fh-build-id` | `presence.ts`, `LanguageProvider.tsx`, `engine.ts`, `cache-buster.ts` | **Runtime compatibility only**: read once to migrate or purge old visitor data. Safe to delete after visitors have migrated. |
| Same key names | `src/test/legacy-migration.test.ts`, `storage-migrate.ts` comment | Test / comment |
| "Vets for Vets" | `docs/meta-funnel-test-report.md` | **Historical/operational doc**: the Stripe account display name the user confirmed. Not an improper external link. Account, provider, keys and recipients were not renamed. |
| Old Pixel `1603482508034636`, `stripe-hub`, `stripe-heartunited`, `pay.freeheartsfoundations.org`, `livraria-cultura` | — | **None left** in runtime-active code (source, public, scripts). Historical/audit docs that cite these names in before→after context are intentional references. |
| `Free Hearts` / `freehearts` (any form) | — | **None left** in runtime-active code, apart from the test asserting its absence and the `fh_*` migration reads. Historical/audit docs (including this report's before→after table) cite old names intentionally. |
| `https://youtube.com…` | `StartWizard.tsx` placeholder text | UI hint, not a link |

The Lovable chat history and git history contain old names. Git history was not rewritten, by rule.

## Allowed external hosts (inventory)

| Host | Use |
|---|---|
| `www.heartunitedfoundation.org` / `heartunitedfoundation.org` | canonical site; meta-capi `event_source_url` allowlist |
| `api.stripe.com` | server: create Checkout Session, read-only status |
| `checkout.stripe.com` | Stripe hosted checkout (redirect target) |
| `connect.facebook.net`, `www.facebook.com` | Meta Pixel script, noscript pixel |
| `graph.facebook.com` | server Conversions API (`v21.0`) |
| `fonts.googleapis.com`, `fonts.gstatic.com` | web fonts |
| `ai.gateway.lovable.dev` | server translation endpoint (`/api/public/translate`) |
| `schema.org`, `www.sitemaps.org` | schema identifiers only |
| `instagram.com` | footer social link (root, see below) |
| `example.com`, `evil.*`, `bad.com` | test fixtures only |

No old tracking backend URL remains in the code.

## Hardcoded secret scan

Patterns searched: `sk_live_`, `sk_test_`, `rk_live_`, `whsec_`, `EAA…` (Meta token), `AKIA…`, PEM `-----BEGIN`, JWT `eyJhbGci`. **No matches.** The only mention is the `sk_test_dummy_not_real` placeholder in tests, which is not a credential.

## Assets

- `public/logo.png`, `public/logo-white.png` and `public/favicon.png` were inspected visually: Heart United Foundation mark (red heart, figures, coral sun). No old branding.
- Campaign photos in `public/images/` are all served locally. No old-brand text was seen in the names or in the paths used by `mockData`, so no photos were removed. Pixel content was not inspected one by one.

## Simulated content (unchanged by this audit)

`src/data/mockData.ts` holds the campaigns, totals, donors, blog posts, events and causes. The contact form, newsletter and start-campaign wizards have no backend. These were not migrated here, by scope.

## Real data still pending (not invented)

| Field | Current value | Status |
|---|---|---|
| `brand.ein` | `EIN: 00-0000000` | **placeholder**; the real EIN is needed |
| `brand.legal.address` | 1209 Orange Street, Suite 200, Wilmington DE (a registered-agent address) | needs confirming as the real legal/mailing address |
| `brand.legal.entity` / `taxStatus` | "Heart United Foundation, Inc.", Delaware nonprofit, 501(c)(3) | **unverified**; needs confirmation and a determination letter |
| `brand.social.instagram` | `https://instagram.com/` (root) | **placeholder**; the real profile URL is needed |

These values appear on the legal and footer pages.

## External limits

- **Vercel and Lovable secrets:** not read. Vercel must run `bun run build` with `VERCEL=1`, which it sets itself.
- **`SITE_URL`:** optional. When unset, the sitemap uses `brand.domain`.
- **Stripe:** the user previously confirmed the Vets for Vets display name for the live account `acct_1UHurb0e1KoMfoMm`. External credentials (Stripe keys, webhook secrets, Vercel/Lovable env) were not audited here; nothing was changed in Stripe.
- **Names outside this repository** were not checked or changed from here: the GitHub repository, the Vercel project, the Lovable project URL (`hopeful-campaigns-hub.lovable.app`) and the central hub project.
- **Search engines:** the canonical, sitemap and `og:*` changes reach the live site only after the next deploy. Crawlers and social previews update on their own schedule.
