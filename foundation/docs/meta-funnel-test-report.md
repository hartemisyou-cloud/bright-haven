# Meta funnel test report — Heart United Foundation site

Date: 2026-10-02 (UTC). Pixel: `3390495704454901`.
Scope: this site only. The central hub (project `f306c4a1-844b-44ec-a2ba-6d7439f6c9a8`) is the only sender of Purchase and was not tested here.
No real Meta, Stripe or webhook requests were sent. Every external call was mocked or blocked.

Base commit inspected: `6d64eb7b6402c0554817111daad63d1e7beb2d6b`. The fix and tests in this report are in the next commit on the connected branch, right after it.

## 1. Event matrix

| Event | Status | Trigger (page / action) | custom_data sent |
|---|---|---|---|
| PageView | **Fires** | Every page load and every client-side route change, including search changes (`__root.tsx` effect on `pathname`/`search`) | `{}` |
| ViewContent | **Fires** | Campaign page `/campaigns/$id`, on mount or when the campaign changes | `content_type: "product"`, `content_name` (campaign title), `content_ids: [internal id]`, `content_category`, `currency: "USD"`, `value: 0` |
| InitiateCheckout | **Fires** | Donation drawer, "Donate $N" (`DonationSheet.handleContinue`), before `POST /api/create-checkout-session` | `value` (USD dollars, not cents), `currency: "USD"`, `content_type`, `content_name`, `content_ids`, `num_items: 1` |
| Search | Type + server allowlist only | Never fired | — |
| AddPaymentInfo | Type + server allowlist only | Never fired. Card entry happens on Stripe-hosted Checkout. | — |
| Lead | Type + server allowlist only | Never fired | — |
| Contact | Type + server allowlist only | Never fired. The `/contact` page sends no event. | — |
| CompleteRegistration | Type + server allowlist only | Never fired | — |
| Purchase | **Blocked** | Removed from the browser type and refused by `/api/public/meta-capi` (400) | — |
| Donate | **Blocked** | Same as Purchase | — |

The `/donation/success` page fires only the global PageView. It never fires Purchase or Donate.
Campaign title and internal id appear only in Meta `custom_data`. They are never sent to Stripe.

## 2. Browser → CAPI contract (`trackMeta`)

- A single `event_id` (`crypto.randomUUID`) is used for `fbq('track', name, data, { eventID })` and for the CAPI body `eventId`, so Meta can deduplicate the pair.
- The CAPI call is `POST /api/public/meta-capi` with `keepalive: true` and this body: `{ eventName, eventId, eventSourceUrl: location.href, fbp, fbc, customData, userData? }`.
- `fbp`: the existing `_fbp` cookie, otherwise a seeded `fb.1.<ms>.<random>`.
- `fbc`: the existing `_fbc` cookie, otherwise derived from the URL `fbclid` as `fb.1.<ms>.<fbclid>`. An existing cookie is never overwritten.
- No call site sends `userData`, so no email, name or phone reaches Meta from the site.

## 3. Server handler `/api/public/meta-capi`

- Allowlist: PageView, ViewContent, Search, InitiateCheckout, AddPaymentInfo, Lead, Contact, CompleteRegistration. Anything else returns 400, even when the token is configured.
- **Fixed in this pass:** `event_source_url` must now be an http(s) URL on `heartunitedfoundation.org` / `www.heartunitedfoundation.org` or the serving host (preview). Before, any URL was accepted, including foreign sites and `javascript:`. Now these return 400 `invalid_source` and nothing goes to Meta.
- The token is sent in the JSON body as `access_token`, never in the URL or headers. The request times out after 8 s. Success requires HTTP 2xx and `events_received === 1`.
- Logs show only the HTTP status and Meta's error code and type, never the token, the body or any PII.
- Env vars read inside the handler: `META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN`. If either is missing it returns `{ ok:false, error:"not_configured" }` (200) and makes no Meta call. If `META_PIXEL_ID` differs from `3390495704454901` it logs a warning but still uses the env value; it does not switch Pixels silently.

## 4. Checkout and return contract (compare with the central hub)

Session `metadata` and `payment_intent_data[metadata]` are identical:

| Key | Value |
|---|---|
| `order_id` | `ord_<32 hex>`, equal to `client_reference_id` |
| `campaign_id` | `cmp_<32 hex>`, opaque |
| `checkout_flow` | `vets-for-vets` (older sessions carry `production_donation_checkout` / `production_donation`) |
| `donation_amount_usd` | integer string; `unit_amount` = value × 100 |
| attribution (only when captured) | `utm_source/medium/campaign/content/term/id`, `src`, `sck`, `csid`, `fbclid`, `gclid`, `ttclid`, `fbp`, `fbc` |

- Never sent: `landing_page`, domain, URLs, campaign slug, campaign title, unknown keys.
- Product name: `$<amount> Donation` (e.g. `$20 Donation`); product description: `Save a life today.`.
- Ad names in UTMs are preserved verbatim, e.g. `Ad Name (v2)`. URL-looking values are dropped.
- `/api/donation-status` uses only `session_id` (`cs_test_`/`cs_live_`). Forged `amount`/`campaign_id` in the URL are ignored. It requires the returned `session.id` to match, plus `livemode`, `order_id`, `cmp_`, amount, currency, `status: complete` and `payment_status: paid`. It returns no PII and sets `Cache-Control: no-store`.

## 5. Results

| Suite | Kind | Result |
|---|---|---|
| `src/test/meta-capi.test.ts` | Real route handler; mocked Meta `fetch` | 25/25 pass. Against the pre-fix handler, 2 fail (foreign origin, `javascript:`). |
| `src/test/track-meta.test.ts` | Real `trackMeta` and attribution with simulated window/cookies/fbq/fetch/localStorage | 5/5 pass |
| `src/test/checkout-and-status.test.ts` | Real checkout and status handlers; mocked Stripe `fetch` | 7/7 pass |
| **Total** | | **37/37 pass** |
| Local browser walkthrough (Playwright, `localhost:8080`, Meta/CAPI/checkout intercepted and fulfilled locally) | Real UI | Sequence: PageView (home with `utm_source`, `utm_campaign="Ad One"`, `fbclid`) → PageView + ViewContent (Lilah) → InitiateCheckout (`value: 100`) → PageView on `/donation/success` with a forged `session_id` and `amount=999`, page showed "Donation not confirmed". No Purchase. Every CAPI event had a unique `event_id` and the same derived `fbc`. The checkout POST carried `utm_source`, `utm_campaign`, `fbclid`, `fbp`, `fbc` and `csid`. |
| `tsgo --noEmit` | | pass |
| `bun run build` (Cloudflare preset, Lovable) | | pass |
| `VERCEL=1 bun run build` | | pass; `.vercel/output/functions/__server.func` |
| Live `https://www.heartunitedfoundation.org/` (read-only HTML fetch) | | serves `fbq('init','3390495704454901')` from Vercel. The `event_source_url` fix is not live until the next Vercel deploy. |

Run: `bunx vitest run src/test`.

## 6. Limitations (mock vs real)

- No request went to Meta Graph or Stripe. Real `events_received`, token permission on Pixel `3390495704454901`, and Event Manager deduplication are **not** verified.
- In the browser walkthrough `fbevents.js` was blocked, so browser-Pixel network hits were not observed. Browser/CAPI `event_id` parity is proven by the unit test.
- Vercel runtime secrets cannot be read from this workspace. Whether `META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN` are correctly set in Vercel is **unverified**.
- Webhooks were not forged. Purchase and UTMify on the central hub were not tested here.

## 7. Vercel environment (Production) required by this site

| Variable | Value / requirement |
|---|---|
| `META_PIXEL_ID` | `3390495704454901` |
| `META_CAPI_ACCESS_TOKEN` | Token with access to Pixel `3390495704454901` |
| `STRIPE_SECRET_KEY` | Key for the Vets for Vets account (test first, then live) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_` for `/api/webhooks/stripe` (verify and log only) |

No `VITE_` variables are needed. The browser Pixel ID is set in the code.

## 8. Contact form (out of scope, unchanged)

`/contact` `onSubmit` only calls `e.preventDefault(); setSent(true);`. Nothing is sent anywhere: no backend, no email, no Meta event.
So no Contact or Lead event is fired on that fictitious "success". Wiring one would report conversions that never happened. The form was not changed in this pass.

## 9. External test fixtures

`docs/meta-test-fixtures.json` was generated from the real `/api/public/meta-capi` handler, with local fake env and a mocked `fetch`; no external calls were made.
It contains the outgoing Graph JSON for all 8 allowlisted events: 3 `implemented`/WIRED and 5 `allowed_only`/NOT_WIRED.
`access_token` is removed, and `event_time`/`event_id` are placeholders to replace when sending.
