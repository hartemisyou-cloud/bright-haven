# Final narrative and donation-panel adjustment

Parent commit: `7794395cce3906d420d9fc8ee963d76770379687`. Earlier corrections and all asset pointers remain unchanged.

- Public imported accounts now carry an EN/ES original-campaign/organizer attribution, eligible for the existing translation engine. The disclosure distinguishes intended uses from Heart United payments or transfers. External source links are separate, underlined narrative links, never Stripe buttons. Only explicitly documented fundraiser URLs are used; unknown URLs are not inferred. Lilly and other campaigns without an unequivocal primary fundraiser URL retain attribution without a link.
- Victoria and Deontae intended uses are explicitly described as organizer purposes. Georgina's conflicting $20,000/$5,000 targets and Mum's £25,000 target, historical receipt statements and available-funds statements are omitted from the public narrative only. Similar receipt statements in other imported accounts are suppressed. Unrelated documented medical costs and nonfinancial history remain. Archived records are not modified.
- Terms describe the existing one-time Stripe checkout, not newly available subscriptions. Contact/cancellation guidance remains for previously established recurring contributions, with refund review rights retained.
- DonationSheet no longer asks for unused first/last names or a message. Its starter, amounts, minimums, presets, actions, API payload, attribution and Meta event logic are unchanged.
- Footer retains neutral Stripe processing copy, contact/refund links and the existing VETS FOR VETS project identification/address/EIN. Removed the separate claim identifying the Heart United brand itself as a nonprofit. No payment recipient or beneficiary-transfer mechanism is inferred or asserted.
- Translation namespace and client cache version advanced to prevent removed terms or claims returning from prior caches.

## Verification

- Full test suite: **32 files, 458 tests passed**; five new narrative regressions, including source allowlisting, conflicting target suppression, unchanged archive and preserved medical costs.
- Browser: **130 pages × desktop/mobile = 260 checks**, plus focused EN/ES imported narrative/source and terms checks; no page errors or deleted-host requests.
- Donation panel: no input/textarea fields; amount selection and error/retry flow exercised. Two mocked checkout requests; exactly one deduplicated InitiateCheckout with USD 100 and unchanged UTM/fbc/event-ID checks. Full panel screenshot inspected after its opening animation.
- Automatic preview compilation: **build OK**. No manual build command (the preview harness compiles project edits).
- **Zero real payment/tracking events sent**; API endpoints intercepted and all external services blocked. Media uses local downloaded fixtures. All earlier asset integrity tests passed.

No publication, Vercel promotion, credential/webhook changes, new external source reads or Stripe/Hub record changes. Live translations and real payment processing intentionally remain untested.