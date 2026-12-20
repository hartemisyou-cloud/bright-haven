# Visual restoration — review branch

Branch verified before edits: `restaurar-visual-apoio`, starting at `fb4d45c6720fcb1556f8af497d80fd7c9d688abd`.
Reference inspected with `git show 80cc1c5:<path>`; the Remix reference was not edited.

## Delivered

- Restored campaign progress, six existing presets, appeal-purpose panel, creation date when documented, and expandable public GoFundMe donations with same-list largest/latest highlights.
- Explicit independent catalog: **13 historical campaign snapshots and 104 individually documented public donations**, original currencies, source links and snapshot dates. PublicCampaign remains the allowlist; no legacy financial fields or generated donors are used.
- Wyatt: USD 61,312 / 100,000, 61%, 2,278 historical donations, January 22, 2025 creation date, seven documented rows; Jodi Timmons USD 50 largest and Anonymous USD 10 latest within that list.
- Girls: EUR 9,733 / 10,000 and 591 historical donations; the separate Stripe contribution remains USD with existing values.
- Restored David's home photo/title/category and floating link without figures; real help/refund links and neutral badges; colored About mission panel using existing text; featured arrangement on Most Loved without invented ranking.
- Approved excerpt fills an otherwise empty story. Original narrative attribution, recovered photos, missing-photo behavior, payment/tracking contracts and routes remain intact.

## Precise data gaps

Resolved in the final correction based on `280fe472`: the documented literal source-import blocks at immutable commit `80cc1c51cc9e51499adcd606ce301daeabe9f76a` supply Adrian's 20 and Jessica's seven public records, plus the 21 exact donation timestamps for Victoria, Grace and Kids Hope and four creation timestamps for Bernadette, Nathan, Georgina and Kids Hope. Names, amounts, order and anonymity were checked against the same imported records; messages and all unrelated fields were excluded. `docs/restored-literal-history.json` records only these authorized values and their immutable origin for regression verification. The runtime catalog contains literals only and does not import or execute mockData. Wyatt's seven records are unchanged.

## Validation

- Full Vitest suite: **33 files, 478 tests passed**.
- Preview compiler: latest `/tmp/observability/build-errors.log` entries report **build OK**. No separate manual production build was run because this environment's instructions reserve builds/typechecks for the automatic harness.
- Isolated browser checks: **12 page/viewport combinations**, desktop 1440 and mobile 390, covering Wyatt, Girls, David without provenance, home, About and Most Loved; no horizontal overflow or page errors.
- Wyatt list expands from six to seven records. Explicit check preserves the original November 8 donor calendar date despite its UTC boundary. Source names/dates are protected from machine translation.
- Three intercepted checkout attempts (one simulated failure, retry/double click, and Girls USD flow); simulated Pixel/CAPI deduplication and UTM attribution asserted. **Zero external payment/tracking events and zero requests to the deleted media host**. Fonts and selected valid photos were fulfilled from local fixtures; nonfixture external hosts blocked.
- `git diff --check` passed. No API, payment, cron, tracking, credentials, configuration, media pointers, causes, events or terms files changed. No publishing, merge or promotion.

## Changed files relative to fb4d45c

`AGENTS.md`, `roadmap.md`, `docs/visual-restoration.md`, `e2e/visual_restoration.py`, `src/data/gofundme-history.ts`, `src/test/gofundme-history.test.tsx`, `src/components/site/CampaignHistory.tsx`, `src/components/site/CampaignPurpose.tsx`, `src/components/site/CampaignCard.tsx`, `src/components/site/DonationSheet.tsx`, `src/routes/campaigns.$id.tsx`, `src/routes/index.tsx`, `src/routes/about.tsx`, `src/routes/most-loved.tsx`.

During platform maintenance, the environment automatically saved work as checkpoint `1d38ab8`. That checkpoint is preserved; the final review commit follows it without amendment, reset, squash or merge. Therefore the branch contains the automatic checkpoint plus the final commit, rather than a single commit from the starting point.

## Final short correction — base 280fe472

- Same review branch verified before writing, at the exact requested base.
- Focused tests: **41 passed in two files**, including 13/104 counts, full literal-record correspondence, four creation dates, original ISO dates, unchanged Wyatt, unknown/`eduardo` exclusion and existing public-integrity/media regressions.
- Isolated browser verification at **390/768/1440**: no overlap between David's pill, title and TrustStrip; 390 and 1440 positioning is unchanged. Only tablet widths reserve 40px of extra space below David. Adrian, Jessica and Wyatt expanded to 20/7/7 rows with original dates; no page errors or real provider calls.
- Automatic compiler reports **build OK**; no separate manual build run, per environment instructions.
- A pre-existing decorative SVG outside the hero produces page-width overflow at 768; it is unrelated to David's pill and remains untouched as requested. The hero and its pill/TrustStrip fit without overlap.
- Changed in this correction: `src/data/gofundme-history.ts`, `src/routes/index.tsx`, `src/test/gofundme-history.test.tsx`, `docs/restored-literal-history.json`, `docs/visual-restoration.md`, `roadmap.md`. Checkout, tracking, media, settings and all other files remain untouched. No merge or publication.