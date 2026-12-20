# Follow-up media recovery — 2026-11-12

Parent: `8e8b9ee8051cb338bd6f12328b335e397386f674`. This is a separate follow-up commit; the prior public-integrity correction is preserved.

## Result

- 27 files recovered: 16 size-compatible originals and 11 current same-campaign source replacements (Jas: 4; Talia: 7).
- All downloads returned HTTP 200, had image MIME types, and passed image decoding checks. All 16 original sizes match both the owner's supplied numbers and the archived old pointers.
- All 27 newly hosted URLs returned HTTP 200 with matching image MIME, size and SHA-256 against downloaded bytes. Size compatibility does not establish byte identity to inaccessible old objects.
- All 39 earlier pointer files remain byte-identical under their existing integrity manifest; all 39 hosted images returned HTTP 200 with their recorded sizes. Wyatt, Bernadette, Girls and Grayson covers are unchanged.
- Jas's supplied cover is PNG, not JPEG: it is stored with a PNG CDN filename/MIME, retaining the existing pointer import filename. Cover/gallery/organizer positions are unchanged.
- Raw photos remain outside the repository; only Lovable asset pointers are committed. Source URLs, old pointers and recovery classifications are recorded only in `docs/remaining-media-recovery.json`.

## Unavailable originals

Exactly four unique legacy objects remain unavailable: `wyatt-cover.png` (organizer portrait only; Wyatt's recovered campaign cover is unchanged), `louis-cover.png`, `tragedy-recovery-campaign.png` (cover and organizer), `save-life-cover.jpg`. Existing accessible local placeholders render without requesting the deleted project's objects. No substitute person or generated image was used. All 27 supplied URLs were accessible: no supplied download failed.

## Public text correction

- Removed the direct-transfer promise in the shared brand mission and replaced the footer mission with protected local payment disclosures for all 18 supported languages, including Portuguese: “Os pagamentos são processados pelo Stripe.”
- Footer disclosures bypass machine translation and stale translation caches. Bumped the translation cache namespace and client cache version; language choice and attribution storage are preserved.
- Removed residual universal dollar-traceability wording on About and campaign-list metadata. Removed illustrative dollar claims and overnight matching promises in blog advice. Sample event/partner records remain excluded from public listings; no legacy financial/history records were changed or copied.

## Validation

- Full Vitest suite: **31 files, 453 tests passed**, including 6 new media/cache regressions. Existing checkout, amount/currency, registration, Meta and attribution tests use mocked services.
- Full sitemap browser regression: **130 pages × 2 widths = 260 checks**, no page errors, no known-dead-host requests. Simulated checkout failure followed by retry: 2 mocked checkout requests, one deduplicated InitiateCheckout, USD 100, preserved UTM and fbc/event-ID contracts.
- Focused media browser checks: **26 desktop/mobile page checks**, all 27 new images rendered from locally intercepted original fixture bytes; **18 footer language variants checked**, Portuguese footer screenshot inspected. No horizontal overflow in those page checks.
- HTTP/MIME/size validation outside browser: **66 recovered image URLs** (27 new + 39 previous).
- Automatic preview compilation: **build OK**. No manual project build was run because the preview harness compiles changes automatically.
- **Zero external payment/tracking events or checkout calls sent**; browser API endpoints fulfilled locally, remote services blocked. Only supplied image hosts and Lovable asset hosting were accessed for media download/upload/read-back.

## Gaps and restrictions

- Four originals still need verifiable bytes. The 11 Jas/Talia replacements are explicitly not claimed to be copies of the old files.
- Other page translations were mocked rather than fetched from the live translation service; all 18 payment disclosures are local and were checked directly. Real Stripe/Meta/UTMify processing was intentionally not tested.
- No publication, Vercel promotion, credential/webhook changes or Stripe/Hub record edits.

## Changed files

- 27 pointers: `src/assets/{venus-cover.jpg,mum-cover.png,walk-again-cover.jpg,mohammed-cover.png,mohammed-{1,2,3}.jpg,andrew-cover.jpg,andrew-organizer.jpg,andrew-{1,2,3,4,5,6,7}.jpg,prosthetic-leg-cover.jpg,prosthetic-leg-organizer.jpg,prosthetic-leg-{1,2}.jpg,talia-cover.jpg,talia-organizer.jpg,talia-{1,2,3,4,5}.jpg}.asset.json`.
- Presentation/caches: `src/components/site/Footer.tsx`, `src/config/brand.ts`, `src/i18n/footer-copy.ts`, `src/i18n/engine.ts`, `src/lib/cache-buster.ts`, `src/data/mockData.ts`, `src/routes/about.tsx`, `src/routes/blog.tsx`, `src/routes/campaigns.index.tsx`.
- Tests: `src/test/remaining-media-recovery.test.ts`, `e2e/public_integrity.py`, `e2e/media_recovery.py`.
- Documentation: `docs/remaining-media-recovery.json`, this report, `AGENTS.md`, `roadmap.md`.

Browser fixtures are temporary files, not committed photos. Re-run `e2e/media_recovery.py` with `CAMPAIGN_MEDIA_FIXTURES` mapping asset paths to local `{file, content_type}` and `CAMPAIGN_DATA_FIXTURES` containing `{id, images}` campaign records. The test blocks external services throughout.