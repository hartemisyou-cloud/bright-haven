# Zach reference update

Reference: project `1bcd8b9d-a92c-4966-99f6-e9e09510ff9e`, snapshot `9f0633d7`.

- The title, five story paragraphs, organizer, USD 6,179.91 raised / USD 20,000 goal, 202 donations and eight literal donor rows already matched.
- Added the reference's missing hospital gallery photo in its second position. Source pointer `0015c818-bcd3-42aa-a738-819c3ad2c06b` returned HTTP 200, image/png, 472,872 bytes, 720 × 405. Uploaded through this project's asset flow.
- Corrected the separate history catalog's malformed creation timestamp to the exact reference value `2026-10-03T12:12:00Z`.
- The original cover/organizer pointer belongs to the deleted project `76fb9c54-2f2e-45d2-8c54-302e68c4e229`. Its prescribed download returned HTTP 404. The original reference and accessible fallback remain intact; the hospital photo is not substituted for the cover or organizer.
- Follow-up: located the separate `tragedy-recovery-campaign-restored.png.asset.json` in the reference snapshot. Its current-project download returned HTTP 200 and the exact documented 973,463 bytes. Transferred without edits and assigned to cover, first gallery position and organizer; the unavailable legacy pointer remains archived. This resolves the cover/organizer gap above.
- Follow-up browser verification: cover, first gallery image and organizer loaded with natural width 884 at desktop 1440 and mobile 390. Screenshots confirmed the original photo in both positions, with no requests to the dead host and no runtime errors. External provider calls intercepted.
- The indicated donation-panel box already uses the reference's layout, shield, colors and typography. Its text now mentions secure Stripe processing and case-by-case refund review. The reference's automatic full-refund and 100%-security claims were not copied because the existing refund policy does not establish them.
- No checkout/tracking code, payment amounts, credentials, publishing or source-project changes.

Validation: 491 tests passed across 36 files; automatic build OK. At 1440 and 390 pixels, the real page loaded the hospital photo (720px natural width), preserved totals and optional drawer fields, and displayed the refund panel. Payment/tracking requests were intercepted; no runtime errors occurred.