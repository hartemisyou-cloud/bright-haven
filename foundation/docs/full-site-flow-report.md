# Full site flow report — Heart United Foundation

Scope: local dev server (`http://localhost:8080`). External services are intercepted in the browser: Stripe API and hosted checkout, `connect.facebook.net`, `facebook.com`, `graph.facebook.com`, and `/api/public/meta-capi`.

- **Local tests (this workspace):** zero Stripe sessions, payments, webhooks or Meta events were created. The eight Meta TEST18210 sends were not repeated.
- **External check by the user (production):** exactly one live Checkout Session was created and left unpaid. No card or personal data was entered and nothing was charged. Details below.

## Credentials (presence only, values never read out)

| Secret (Lovable workspace) | Present | Mode |
|---|---|---|
| STRIPE_SECRET_KEY | yes | **LIVE** (`sk_live_` prefix) |
| STRIPE_WEBHOOK_SECRET | no | — |
| META_CAPI_ACCESS_TOKEN | yes | n/a |
| META_PIXEL_ID | yes | n/a |

**Blocker:** this workspace has no Stripe TEST key, so a real hosted-checkout E2E (session creation, 4242 card, `/api/donation-status` against Stripe) cannot run locally without touching live mode. Not done. The Vercel environment's keys can't be read from here.

## Totals

- Browser flow script `e2e/full_site_flow.py`: **47/47 PASS**
- Safeguard regression script `e2e/donation_guards.py`: **2/2 PASS**
- Unit/handler tests (vitest): **37/37 PASS** (meta-capi 25, track-meta 5, checkout/status 7)
- **Total: 86 checks.** `tsgo --noEmit` OK; `VERCEL=1 bun run build` exit 0.

## Evidence matrix

| Step | Evidence | Result |
|---|---|---|
| Direct navigation, 18 routes (home, listing, category, campaign, about, contact, causes, events, blog, most-loved, help-center, legal pages, 3 start wizards, cancelled) | HTTP 200 | PASS |
| Unknown route | HTTP 404 + not-found page | PASS |
| Unknown campaign | 404 + "This campaign is no longer here" | PASS |
| Home campaign CTAs | 20 campaign links; Melissa included | PASS |
| Listing search | 162 → 2 links for "Lilah"; empty state on no match | PASS |
| Category filter `?category=Health` | results shown | PASS |
| Campaign page Meta | CAPI (intercepted): PageView, ViewContent | PASS |
| $3 temporary preset | only on Lilah; absent on Melissa | PASS |
| Drawer double click | exactly 1 POST to `/api/create-checkout-session` | PASS (see note) |
| Checkout body | only `campaignId`, integer `amount`, `attribution` (no name/email/message) | PASS |
| UTM continuity home → campaign → checkout | utm_source/campaign from home, utm_content from campaign URL | PASS |
| fbclid / fbc | `fbclid` sent, `fbc` = `fb.1.<ms>.E2EFBCLID` | PASS |
| InitiateCheckout | sent; no Purchase/Donate | PASS |
| Redirect | mocked `checkout.stripe.com` reached | PASS |
| Server error → retry | error message shown, drawer stays open, second attempt redirects | PASS |
| Back from Stripe | Donate enabled again | PASS |
| Return paid (mocked status) | "Thank you!" with Stripe $20; forged `amount=99999` ignored | PASS |
| Return not_confirmed / pending | correct screens | PASS |
| Forged link without session_id | "Donation not confirmed", forged $500 not shown | PASS |
| Return pages Meta | PageView only, no Purchase/Donate | PASS |
| Cancelled with unknown code | page renders, no error | PASS |
| Contact form | shows "sent", **zero POSTs**, no Contact/Lead event | PASS (simulation, see below) |
| Mobile 390×844 drawer → checkout | 1 POST, redirect | PASS |
| Amount min/max, fractional, $3 off-Lilah, unknown campaign | server rejects before Stripe (vitest) | PASS |
| donation-status forged params / wrong session / invalid id / 404 / 500 | vitest with mocked Stripe | PASS |

The drawer has no free-text custom amount, only preset buttons, so there is no custom-input case to test in the browser. Min/max are enforced on the server.

## Changes made

`src/components/site/DonationSheet.tsx`, defensive hardening:
1. A synchronous ref guard stops a second checkout request if Donate is clicked again before React re-renders the disabled state.
2. A `pageshow` (bfcache restore) handler re-enables Donate after the back button from Stripe.

**Regression evidence (`e2e/donation_guards.py`):**

| Test | How it forces the case | With safeguard | Safeguard removed |
|---|---|---|---|
| Same-tick double activation | two synchronous `.click()` calls in one task; the button is not yet disabled between them (`disabled=false` observed) | 1 POST — PASS | 2 POSTs — **FAIL** |
| bfcache restore | checkout request held open (submitting, Donate disabled), then `pageshow` with `persisted: true` dispatched, component still mounted | re-enabled — PASS | stays disabled — **FAIL** |

Each safeguard was removed on its own, its test failed, and the file was restored (byte-identical check) before a final 2/2 run. The `pageshow` test fires a synthetic event; a real Safari/Firefox bfcache restore was not reproduced in headless Chromium. The double-click scenario in `full_site_flow.py` uses Playwright's `dblclick`, which lets React re-render between clicks, so that one does not detect the bug. The new script does.

No other bug blocking the donation flow was found.

## Donor name and message fields

The first name, last name and message typed in the donation drawer are currently **not sent and not stored** anywhere. The checkout request body carries only `campaignId`, `amount` and `attribution` (verified in the browser), and Stripe metadata does not include them. A public donor message or name on the campaign page is **not** a working feature. This was not changed.

## External evidence collected by the user (production, www domain)

- **Safari on `www.heartunitedfoundation.org`:** opened `checkout.stripe.com` with a `cs_live_` session for US$50; the beneficiary shown was Heart United Foundation.
- That session was **not paid**, and on return `/api/donation-status` answered `state: pending`.
- **Cancelled page:** the cancelled URL with the correct `cmp_` code returned to the Lilah campaign.
- `/api/donation-status` with an invalid `cs_test_` id: HTTP 400, `not_confirmed`.
- **Checkout with amount -5:** HTTP 400.
- **Checkout for an unknown campaign:** HTTP 404.
- **Total live impact:** 1 unpaid live session, no card, no personal data, no charge. The session URL is private and not recorded here.

## Real vs simulated (mockData)

- **Simulated:** campaigns, raised totals, donors, updates, blog posts, events and causes come from `src/data/mockData.ts`; nothing updates them after a donation. The start-campaign wizards and the newsletter have no backend. The contact form only switches to "sent" (`setSent(true)`) and sends nothing; no backend or conversion was added.
- **Real:**
  - Checkout session creation (Stripe API, server-side).
  - `/api/donation-status` read-only verification.
  - Stripe webhook signature check.
  - Meta Pixel and the CAPI endpoint with its allowlist.
  - First-party attribution capture.

## Limits

- No real Stripe test-mode E2E: the only key is live and there is no webhook secret here.
- Browser return-page states used mocked `/api/donation-status` responses; the server verification logic is covered by vitest with mocked Stripe data.
- Meta delivery and deduplication were not exercised; all Meta calls were intercepted.
- Vercel runtime secrets and the live deploy were not verified from this workspace.
