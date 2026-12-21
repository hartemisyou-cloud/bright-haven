# Stripe Integration TODO — Bright Haven Books

Single source of truth for remaining Stripe setup. Scenario A: Checkout Session
calls already existed (`checkoutSessionParams` in `src/lib/stripe-api.ts` and
`buildCampaignCheckoutParameters` in `src/lib/campaign-checkout.ts`); only their
parameters were aligned to the Checkout Studio `fixed_by_ui` values below.
No SDK is used — pure REST via `createStripeApi`, so `ui_mode` defaults to
`hosted_page` (SDK >= 21.0.0 rule; re-check if an SDK is added later).
Campaign checkouts keep `adaptive_pricing: true`; the regular store keeps it
`false`. Mode is `payment` everywhere, so `payment_method_collection` (subscription-only)
is intentionally absent.

## Values to Replace

**Files containing placeholders:**
- [src/lib/config.server.ts](src/lib/config.server.ts)
- [src/lib/campaign-checkout.server.ts](src/lib/campaign-checkout.server.ts)

| Field | Current Value | What to Set |
|-------|--------------|-------------|
| STRIPE_SECRET_KEY | test key required (`sk_test_`/`rk_test_`) | New Bright Haven test key from Dashboard > Developers > API keys (never the Free Wings key). |
| STRIPE_WEBHOOK_SECRET | `whsec_...` required | From Dashboard > Developers > Webhooks for `https://brighthaven-us.com/api/public/stripe/webhook`. |
| SITE_URL / PUBLIC_STORE_URL | unset in Vercel yet | `https://brighthaven-us.com` (success/cancel URLs and cover images derive from it). |
| CENTRAL_CHECKOUT_KEY | >= 32 chars required | Shared secret between `brighthavenfoundation.org` and Books; set in both Vercel projects. |

`success_url` / `cancel_url` / `line_items` are real values (store order page /
`/checkout`; campaign `/checkout/after/<token>` and mapped RF- prices), not placeholders.
Removed parameters: none in Scenario A — `customer_email`, `metadata`,
`client_reference_id`, `payment_intent_data`, `capture_method`, `expires_at`,
`currency` were all preserved; `billing_address_collection` changed `required` -> `auto`
per Checkout Studio.

## Configured Parameters

**Files containing these parameters:**
- [src/lib/stripe-api.ts](src/lib/stripe-api.ts)
- [src/lib/campaign-checkout.ts](src/lib/campaign-checkout.ts)

| Parameter | Value |
|-----------|-------|
| ui_mode | hosted_page |
| mode | payment |
| billing_address_collection | auto |
| phone_number_collection | { enabled: false } |
| automatic_tax | { enabled: false } |
| allow_promotion_codes | false |
| submit_type | auto |
| name_collection | { individual: { enabled: true, optional: true } } |
| origin_context | web |
| adaptive_pricing (campaign only) | { enabled: true } |

## Setup and next steps

- Set the env vars above in the `bright-haven-books` Vercel project, then redeploy.
- Register the webhook endpoint and enable `checkout.session.completed` plus `charge.dispute.created` / `charge.dispute.closed`.
- Test with `4242 4242 4242 4242` (any future expiry/CVC) on mobile and desktop, with long UTMs, from the foundation site.
- Isolation check: Stripe Dashboard must show only book titles / `$<amount>` names, `statement_descriptor` `BRIGHT HAVEN`, and the opaque alias — never `donation`, `foundation`, or a raw campaign name.
- Resources: https://docs.stripe.com and https://support.stripe.com
