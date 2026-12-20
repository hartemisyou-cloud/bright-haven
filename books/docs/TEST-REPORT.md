# Test report

Updated 2026-12-16 04:00 UTC against the development server in the build sandbox. No customer data appears in this file.

## Automated tests (`bun run test --maxWorkers=2`)

82 tests in 7 files, all passing: catalogue rules, covers, checkout validation, buyer and country rules, capture decision and rejection cases, replays and out-of-order events, refunds, status ordering, Stripe key classification, Checkout Session request, webhook signature and handler, email contents including complete contract snapshots, policy placeholders, file validation, database-backed category filtering, and authenticated single-use downloads with isolated fixtures.

## Database routines

Migration `0001_transactions_support_settings` runs a self-test with isolated fixtures (random user id, rolled back at the end): order creation refused while sales are off, idempotent creation, wrong price refused, refund before payment refused, fulfilment grants 4 licences for a book plus a 3-book kit, replay grants nothing more, order and item snapshots immutable, partial refund revokes only the mapped kit, a smaller later amount does not regress, full refund revokes everything, fulfilment after refund does not restore access. The migration applied, so every assertion held.

## Catalogue check (HTTP)

- Product pages in the sitemap: 35; pages with the right title, SKU, price for their position, canonical link and JSON-LD: 35.
- Product links on the catalogue page: 35; identical to the sitemap: True.
- Distinct SKUs: 35.
- Cover images served as valid PNG (30 books × front and back): 60 of 60.
- Failures: 0.

## Responsive audit, signed out (Playwright, Chromium)

Each cell checks: the page's main heading is visible, the bag count survives navigation, no horizontal overflow, no broken image in the first two screens, no console error.

| Page | 360 | 390 | 430 | 768 | 1024 | 1440 | 1920 |
|---|---|---|---|---|---|---|---|
| home | pass | pass | pass | pass | pass | pass | pass |
| catalogue | pass | pass | pass | pass | pass | pass | pass |
| book | pass | pass | pass | pass | pass | pass | pass |
| kit | pass | pass | pass | pass | pass | pass | pass |
| cart | pass | pass | pass | pass | pass | pass | pass |
| access | pass | pass | pass | pass | pass | pass | pass |
| library (signed out) | pass | pass | pass | pass | pass | pass | pass |
| admin (signed out) | pass | pass | pass | pass | pass | pass | pass |
| checkout (signed out) | pass | pass | pass | pass | pass | pass | pass |
| policy | pass | pass | pass | pass | pass | pass | pass |
| policies index | pass | pass | pass | pass | pass | pass | pass |
| contact | pass | pass | pass | pass | pass | pass | pass |
| withdraw | pass | pass | pass | pass | pass | pass | pass |
| faq | pass | pass | pass | pass | pass | pass | pass |
| about | pass | pass | pass | pass | pass | pass | pass |

105 checks, 0 failed.

Signed out, `/library`, `/admin` and `/checkout` redirect to the sign-in page; that redirect is what these rows check.

Two defects were found by this audit and fixed before the run above: the excerpt block widened book pages on phones, and the subject navigation overflowed at 768 px.

## Forms

- Withdrawal form: submitted once with a fictitious address; the page showed a reference (`RFS-` + 10 hex), the UTC time, the statement, and said truthfully that the confirmation email could not be sent yet. The request and its queued email were then found in the database (email `queued`, 0 attempts, reason: no Resend key) and deleted.
- Contact form: same check with the "Charged twice" subject; stored, queued, then deleted.

## Endpoints

- `POST /api/public/stripe/webhook` without configuration: 503.
- `POST /api/public/jobs/email-queue` without the cron secret: 401.
- `GET /api/downloads/{unknown token}` before the final session hardening: 410; malformed token: 404. The final handler requires a bearer session: unauthenticated valid-looking tokens return 401; expired/used or mismatched tokens return 410 after authentication (covered by isolated tests).
- Anonymous access to `book_assets`: permission denied (read and write).

## Signed-in pages (Playwright, Chromium)

77 checks, 0 failed: account, empty library, closed checkout, and all eight admin sections at 360, 390, 430, 768, 1024, 1440 and 1920 px. Each checks the heading, horizontal overflow and page errors. A temporary test account was used, never the owner or a customer. The sanitised matrix is in `docs/audits/signed-in.json`.

- Signed-in bag added and removed one title through `cart_items`, with content and count surviving navigation.
- Both consent checkboxes began unticked. Ticking both did not enable the closed checkout.
- Before a temporary role was granted, admin showed “Admin access only”. After the role was granted, all eight admin sections read real data.
- The temporary admin role was removed after the audit; a database query confirmed **0 admins**. No customer data was exported.
- An isolated category and hidden product were created and reloaded through the admin forms. The public catalogue stayed at 35 titles. Saving BR as an eligible country was refused with “Brazil can never be an eligible country.” The temporary product and category were removed, and the original five categories remain.

Library with purchased titles and an actual order detail page are not exercised here: no paid order exists.

## Latest integrity query

35 published products, 0 on sale, 60 private assets, 30 real cover pairs, 5 categories, 0 admins, eligible countries `[]`. No original catalogue row, editorial field, private file, cover or account was overwritten.

## Production compilation

`bun run build` exited 0 (client and server bundles, Nitro worker output). The application was not published. Typechecking is also covered by the platform's latest `build OK` entry.


## Not tested

- A Stripe test-mode payment end to end (no keys): hosted page, authorisation, capture, webhook delivery, wallets, refunds.
- Real email delivery through Resend (no key, no sender).
- Sign-up, email confirmation and password reset with a real mailbox.
- A file download by a real customer who owns a title (no paid order exists). Isolated tests exercise a correct PDF attachment, single use, expired links, wrong/missing/invalid sessions, unpaid/refunded orders, revoked licences, entitlement lost at the recording transaction, and recording failure. Actual browser Save/share behaviour with paid content has not been exercised.
- Browsers other than Chromium.

## Final expanded public audit

133 responsive checks passed at all seven requested widths, after categories and download authentication were added: home, catalogue, book, kit, bag, sign-in, signed-out library/admin, every policy, Contact Us, withdrawal, About and FAQ. Headings, horizontal overflow and page errors were checked.

All 35 product pages and their catalogue links were revisited in Chromium. Visible cover images were decoded in the browser. All 60 cover endpoints returned valid PNG headers and dimensions. A fresh signed-in check after removing the temporary role passed account, empty library and “Admin access only”; a valid-looking download token without a bearer header returned 401.

The sanitised result matrix is in `docs/audits/final-public.json`. Previous failed audit attempts were test-script issues (SVGs have no image decode method) and a signed-in check during a source reload; they are not counted as passes. The final stable run passed all checks.

## Final signed-in rerun

After the final refresh and download changes, the signed-in audit was repeated: 77 checks, 0 failed (account, library, closed checkout, eight admin sections, seven widths). An isolated category also appeared in the header immediately after saving, without navigation or reload, then was deleted. The temporary admin role was removed again; current admin count: 0.

Final database integrity: 0 incorrect book prices, 0 incorrect kit prices, 0 products on sale, 30 PDF files with PDF signatures, 30 EPUB files with ZIP/EPUB signatures, and no empty private file.
