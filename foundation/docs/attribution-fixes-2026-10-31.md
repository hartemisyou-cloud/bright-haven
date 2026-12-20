# Attribution correction — 2026-10-31

## Scope and implementation

- `src/lib/attribution.ts`: per-window browser memory is updated before serialization/storage writes; sanitized localStorage/sessionStorage fallback; explicit invalid URL keys delete stale values; capture runs before collection and donate-trigger removal. No SSR visitor state or full URLs/PII stored.
- `src/lib/attribution-core.ts`: raw unresolved macros and exact legacy macro tokens rejected before markup removal/truncation; common names, Unicode and real name|ID values preserved.
- `src/lib/attribution-search.ts`, `src/router.tsx`: attribution query values retain raw string semantics, avoiding numeric ID rounding; other router search state retains existing JSON semantics.
- `src/routes/campaigns.$id.tsx`: capture before navigation; remove only donate; preserve query/hash. Melissa Updates untouched.
- `src/lib/hub-attribution.ts`, `src/routes/api/create-checkout-session.ts`: campaign registrations retain fail-closed retries and exact legacy fallback. Without a valid campaign, validated context permits one signed null-campaign registration with a private alias and 1000ms attempt timeout. Errors/configuration failures cannot block donation. No valid context means no request. No context-only alias in Stripe.
- Session and PaymentIntent metadata retain identical order_id, opaque campaign_id, checkout_flow=vets-for-vets, donation_amount_usd and allowlisted attribution. Original campaign remains private to Hub; Stripe receives an alias only for valid campaign registration. Name collection remains disabled. No product changes.

## Evidence

- Full suite: **293 tests passed in 14 files** (including campaign-import tests and all prior attribution/checkout/privacy regressions).
- New regressions: unavailable read/write/both storages; corrupt JSON; stringify failure; session fallback; SPA/reload/SSR isolation; explicit invalid query keys and cached macros; raw templates/common names; long numeric IDs; opaque 500-char fbc; signed null-campaign body verified with independently computed HMAC; exact metadata equality; no useless registration; context-only network/old-Hub/config/timeout failures; campaign failure still 503.
- Automatic project validation: latest completed validation reported **build OK**, including type validation. Manual build/typecheck commands were not run because the project harness handles these checks.
- Existing browser E2E rerun from `/tmp/browser/attribution/meta_drawer_flow.py`: PageView/ViewContent, no IC on open/close/error; double-click produced one successful mocked Session and one IC; USD100, neutral cmp identifier, shared Pixel/CAPI event ID, correct click fbc. All assertions passed. External requests stubbed/aborted.
- Additional browser E2E `/tmp/browser/attribution/query_flow.py`: actual local drawer auto-open; both storage getters throw; donate-only removal retained query/hash/full click and numeric ID; reload recaptured preserved query; USD100 selection, one mocked checkout payload and local simulated redirect; no page errors. All external requests aborted; local Meta endpoint mocked.
- Screenshots: `/tmp/browser/attribution/donate_query.png`, `mock_redirect.png`; existing flow screenshots in `/tmp/browser/meta/`.
- The build/test sitemap generator refreshed sitemap entries for seven already-existing campaigns. No campaign data/media was changed.

## Deployment limits

No publication, live checkout, payment, external Meta/UTMify/Stripe events, production database changes, secret changes, historical event changes or ad changes were performed. Hub extension/SQL deployment is outside this project's verification: real context-only restore is not verified. Publish only after Hub + SQL are ready and explicit owner authorization. Browser checkout is simulated, not proof of a paid live end-to-end outcome.

Base SHA before this task: `e8048a259f4ec29b699e741cd1f586b81c15fdc2`. Git commits are managed by the platform; no stateful Git commands were run. Use `git diff e8048a259f4ec29b699e741cd1f586b81c15fdc2..HEAD` to inspect the delivery.