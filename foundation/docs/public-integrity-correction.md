# Heart United — public integrity correction

Base: `80cc1c5`. One commit only; no publication or Vercel promotion.

## Delivered
- All 109 campaign routes keep their IDs, navigation, photos and donation presets. The public campaign projection excludes legacy goals, raised amounts, donor counts/rows/messages, updates, verification, deadlines, hearts, funded status, membership and creation dates. Unknown financial facts are absent, not zero.
- Removed all generic story/update/donor/member/funding enrichment. Legacy manual financial/history rows remain archived in source and docs but are not public facts. No Stripe/Hub history was read, copied or changed.
- Home (including David), cards, related campaigns, desktop/mobile detail, sticky donation bar, drawer and listing use no legacy financial facts. Most-loved no longer implies a donor/heart ranking; it remains a navigable campaign collection. Listing sorts by display order or title, never invented funding/counts/goals.
- External historical totals are omitted everywhere until primary provenance review; owner-selected display overrides were not promoted into facts.
- Source-note narratives for 24 documented appeals remain; other legacy extended narratives are withheld pending validation, not regenerated. Source narrative payment-use assertions are removed where they could imply receipt here. Titles, excerpts, categories and source organizer/beneficiary attribution remain archival appeal content, not an independent verification claim.
- Removed universal verification/protection/direct-payout promises, unproven impact-by-amount/popularity nudges and synthetic testimonials from public copy and metadata, including English/Spanish. Unconfirmed demo partner/event listings and synthetic blog outcomes are withheld; their URLs remain. Contact email and organization disclosure remain. Form-only success copy no longer claims a message/report/campaign/newsletter was actually sent.
- Translation cache version changes prevent old translated promises from reappearing. No translation request was sent during validation.
- Shared CampaignImage provides discreet accessible fallback across covers, galleries, story images, organizer and drawer; it skips the dead legacy host and remembers other failed URLs across mounts. OG/Twitter omit known missing images rather than introducing another person's photo.
- All **39 recovered pointer files** are byte-identical to base `80cc1c5`, including Wyatt, Bernadette, Girls and Grayson covers. The **31 unavailable legacy pointers** and their imported references remain for later byte recovery. No binary file or pointer was changed or deleted.
- Checkout value/presets/currency/endpoints, opaque campaign IDs, Stripe metadata, registration, Meta/UTM attribution and event deduplication code remain unchanged. Credentials/webhooks remain untouched.

## Validation
| Check | Result |
|---|---|
| Complete Vitest suite | **30 files, 447 tests passed** (434 existing + 13 focused regressions) |
| Public synthetic fixtures | Home, card, campaign desktop/mobile markup, drawer, ranking and homepage ordering pass |
| Fail-closed projection | Throwing legacy getters are never read; unknown goal is not manufactured |
| Photo tests | Valid load, missing src, known dead host, shared error/remount cache, social-image omission pass |
| Recovered media | 39 SHA-256 hashes match the base commit |
| Browser sitemap | **130 pages × 2 viewports = 260 checks**, no page errors |
| Browser checkout | Simulated failure sends no IC; retry/double click yields one successful checkout/IC, USD 100 and preserved UTM/fbc/event-ID deduplication |
| Additional isolated browser flows | Attribution query/hash preservation with both storages failing + reload; same-tick double activation; pageshow.persisted restore; Meta open/close/error/checkout funnel all pass |
| Preview compilation | Latest harness entry: build OK |
| External traffic during browser tests | **0 external requests sent**, 0 known-dead media requests; all app API calls simulated, fonts blocked |

Browser photo fixtures used the locally retained original recovery bytes for the 39 recovered photos; no alternate person's photo or generated image was added. The reusable script falls back to a neutral test pixel only when those optional local fixtures are absent. Screenshots/logs are temporary under /tmp/browser/integrity; reusable regression is e2e/public_integrity.py.

## Precise gaps / intentionally deferred
- Recovery of the 31 unavailable image references is not part of this delivery. They now use fallback, not replacement photos.
- No live payment, Pixel/CAPI/UTMify/Hub delivery, production secrets/webhooks, Vercel promotion, publication, or live CDN availability was tested. Their existing contracts are tested with simulated services; these require a separate authorized live validation.
- Unknown and external historical totals/counts/goals/deadlines/updates remain hidden; no totals were reconstructed from ambiguous docs. Legacy narrative content lacking explicit source notes stays withheld until validated.
- Dynamic translations were intercepted; English/Spanish authored copy was corrected, and stale caches invalidated. Other-language translation quality is not independently verified.
- Remote web fonts were blocked in browser tests; original font links and styling tokens remain unchanged. Screenshots therefore verify layout without external font delivery.
- Old full_site_flow.py was not used as an acceptance suite: it includes obsolete simulated-donor and sent-form expectations. Its relevant flows are covered by the new integrity script and isolated guard/attribution/Meta scripts.

## Changed files
- `AGENTS.md`
- `docs/recovered-media-integrity.json`
- `e2e/public_integrity.py`
- `roadmap.md`
- `src/components/site/CampaignCard.tsx`
- `src/components/site/CampaignImage.tsx`
- `src/components/site/DonationSheet.tsx`
- `src/components/site/Footer.tsx`
- `src/components/site/StartWizard.tsx`
- `src/components/site/TrustStrip.tsx`
- `src/data/homepage-campaigns.ts`
- `src/data/mockData.ts`
- `src/data/public-campaigns.ts`
- `src/i18n/campaign-copy.ts`
- `src/i18n/engine.ts`
- `src/lib/cache-buster.ts`
- `src/lib/campaign-media.ts`
- `src/routes/__root.tsx`
- `src/routes/about.tsx`
- `src/routes/blog.$slug.tsx`
- `src/routes/blog.tsx`
- `src/routes/campaigns.$id.tsx`
- `src/routes/campaigns.index.tsx`
- `src/routes/causes.tsx`
- `src/routes/contact.tsx`
- `src/routes/donation.cancelled.tsx`
- `src/routes/events.tsx`
- `src/routes/help-center.tsx`
- `src/routes/index.tsx`
- `src/routes/most-loved.tsx`
- `src/routes/privacy.tsx`
- `src/routes/refund-policy.tsx`
- `src/routes/start.business.tsx`
- `src/routes/start.family.tsx`
- `src/routes/start.yourself.tsx`
- `src/routes/terms.tsx`
- `src/test/public-integrity.test.tsx`
- `docs/public-integrity-correction.md` (this report)
