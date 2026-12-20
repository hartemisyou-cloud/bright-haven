# Payments, delivery and email: internal setup notes

Internal document. Nothing here is shown to customers. No secret value belongs in this file or anywhere in the repository.

## Current state

- Sales are closed. Every product has `sales_enabled = false`, the list of eligible countries is empty, and no Stripe or Resend key is set.
- With any one of those missing, the server refuses to create an order or a payment page, and `/checkout` shows "Checkout is closed" with the reasons.
- Live Stripe keys are refused by code (`classifyStripeKey` in `src/lib/config.server.ts`). Going live is a deliberate code change, not a configuration change.

## Server-only settings (Project Settings → Secrets)

| Name | Required for | Notes |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | checkout, capture, refunds | Must start with `sk_test_` or `rk_test_`. A `sk_live_`/`rk_live_` key is rejected and keeps checkout closed. |
| `STRIPE_WEBHOOK_SECRET` | webhook | The `whsec_…` signing secret of the **test-mode** endpoint below. |
| `SITE_URL` | return addresses, email links | `https://…` with no trailing slash. Falls back to the preview address if unset. Never taken from the browser. |
| `RESEND_API_KEY` | all emails | Server-only. |
| `EMAIL_FROM` | all emails | A sender on a domain verified in Resend, e.g. `Bright Haven <orders@your-domain>`. |

None of these may be given a `VITE_` prefix. `/admin` → Status shows which are present, never their values.

## Stripe webhook

- Endpoint: `POST {SITE_URL}/api/public/stripe/webhook` (test mode).
- Events to enable:
  `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`,
  `payment_intent.amount_capturable_updated`, `payment_intent.succeeded`, `payment_intent.payment_failed`, `payment_intent.canceled`,
  `charge.refunded`, `charge.refund.updated`, `refund.created`, `refund.updated`, `refund.failed`, `charge.dispute.created`.
- The signature is verified over the raw body (`src/lib/stripe-signature.ts`, 5-minute tolerance) before the body is parsed.
- Live-mode events are logged as `ignored` and never acted on.
- Each event is logged once by its id in `stripe_events` (identity only, no payload). A replay of a processed event returns 200 without doing anything. A processing failure returns 500 so Stripe retries; it can also be retried from `/admin` → Emails & events.

## How a purchase flows

1. `/checkout` (signed in): the server rebuilds the bag from the database (`src/lib/checkout-rules.ts`): published and on sale, one per title, no book granted twice (book + kit, or two kits), nothing already owned, every member's PDF and EPUB present. Country must be on the eligible list (never BR). Both confirmations must be ticked; neither is pre-ticked.
2. `create_order` (SQL) re-checks price and sale flag and stores the order with immutable snapshots: items, included files (with sha256), consent text + version + policy versions, expected total, country, customer email. Idempotent per `(user, idempotency key)`; at most 8 orders per user per hour.
3. Stripe Hosted Checkout: `mode=payment`, `currency=usd`, `billing_address_collection=required`, `adaptive_pricing.enabled=false`, `payment_intent_data.capture_method=manual`, `payment_method_types=card,link` (Apple Pay and Google Pay ride on cards). No shipping, no subscriptions.
4. Webhook → `reconcileOrder` (`src/lib/fulfilment.ts`) reads the session and payment from Stripe and, while the payment is only **authorised**, checks: test mode, USD, amount, link to the order, billing country present, not BR, on the list, equal to the country chosen, card country not BR. Pass → capture. Fail → cancel the authorisation, order `rejected`.
5. Only a payment Stripe reports as `succeeded` with the full amount reaches `fulfil_order` (SQL, one transaction, idempotent): order `paid`, one licence per book (kits expand to their books), bag emptied. Then the confirmation email is queued.
6. Refunds: `apply_order_refund` (SQL). Full → all licences revoked. Partial from `/admin` → only the chosen titles. Partial made directly in Stripe → nothing revoked, order flagged for review.

The contract snapshot includes full policy bodies and merchant details at order creation, protected from later edits by a database trigger. Receipt emails include the full saved terms, with tokens filled from the saved merchant data, not merely links to mutable current pages.

Order status only moves forward: `pending` → `failed` → `expired | cancelled | rejected` → `paid` → `partially_refunded` → `refunded`.

## Downloads

`/library` → `requestDownload` (signed in, licence and payment checked) creates a single-use token valid for 3 minutes; `GET /api/downloads/{token}` verifies the current bearer session matches the token owner, then checks the licence and payment again, reads `book_assets` with the service role, uses `record_download` to recheck entitlement under an order lock, log the download and stamp `orders.first_download_at` in one transaction. Making a link does not count as a download. The library retrieves the file with the bearer header, then shows a Save button (or the share sheet on supported touch devices); merely copying a token URL to another browser does not authenticate it.

## Email

Outbox table `email_outbox`, unique `dedupe_key`, sent through Resend with the same key as `Idempotency-Key`. Retries after 1, 5, 30, 120 and 720 minutes, then `failed`. A row is `sent` only when Resend accepted it and returned a message id. The queue runs after every webhook, every support form, and on demand from `/admin`. `POST /api/public/jobs/email-queue` (bearer `LOVABLE_CRON_SECRET`) exists for a scheduler; **no schedule is created yet**, because there is no published address to call.

## Admin

Nobody is an admin by default. To make an account an admin, the owner inserts its user id into `public.user_roles` with role `admin` (through the backend, not through the site). Every admin server function re-checks the role with the caller's own session.

## Tested automatically (`bunx vitest run`)

Checkout rules, buyer rules, capture decision (12 rejection cases), replays, out-of-order events, declined → paid, expired, cancelled, full and partial refunds, status ordering, test/live key classification, the Checkout Session request, webhook signature and handler, email contents, policy placeholders, file validation. The SQL routines run a self-test with isolated fixtures inside migration `0001` (rolled back at the end).

## Not yet tested, because it needs real keys

- A real Stripe test-mode payment end to end: hosted page, authorisation, capture, webhook delivery.
- Apple Pay, Google Pay and Link on the hosted page.
- A refund through Stripe and the `charge.refunded` / `refund.updated` events it produces.
- Stripe's actual event payload shapes for disputes.
- A real email through Resend, and Resend's handling of the idempotency key.
- The scheduled retry of the email queue.

## Legal and operational launch blockers

Company identity, support address, governing law, country eligibility and tax treatment must be confirmed before any sale. The policy templates preserve mandatory rights; they are not a certification of compliance in an unconfirmed jurisdiction. Download events are evidence of supply beginning, not an automatic refusal of withdrawal across an entire order. No download right is lost merely by issuing a link.

## Admin integrity

Categories are editable (key, label, shelf text, order and navigation visibility). A category used by products cannot silently be renamed; create a new one and explicitly recategorise products. Kit membership replacement and policy publication use transaction routines. All changes require the verified admin middleware. The temporary audit admin role was removed; no account currently has that role.
