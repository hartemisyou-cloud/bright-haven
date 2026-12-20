# Central checkout orchestrator (Shopify-only)

Checkout runs **only** through the Central de Checkouts (Shopify). Both server-only environment variables are required:

- `CENTRAL_URL=https://checkout-orquestra-lojas.lovable.app` — must be a bare HTTPS origin, without credentials, path, query or hash.
- `CENTRAL_CHECKOUT_KEY` — supplied through Secrets/Vercel; never committed or logged.

Without either value (or with an invalid `CENTRAL_URL`) the endpoint returns `503 { "error": "Checkout is not configured" }` and makes no network call. A central failure is logged with its HTTP status only (never the key) and returns `502 { "error": "Could not start checkout" }`. Success returns `{ "url": "https://…", "orderId": "ord_<32 hex>" }` to the browser. The root `referrer=no-referrer` policy prevents the checkout provider from receiving this site's origin as `Referer`.

## Request

`POST {CENTRAL_URL}/api/public/checkout/start`

Headers:

```text
Authorization: Bearer CENTRAL_CHECKOUT_KEY
Content-Type: application/json
```

Body:

```json
{
  "idempotencyKey": "ord_<32 hex>",
  "lines": [{ "sku": "MRS-TICKET-20", "quantity": 1 }],
  "context": {
    "amount_cents": 2000,
    "currency": "usd",
    "cancel_url": "https://www.mrs-care.org/donation/cancelled?campaign_id=cmp_<32 hex>"
  }
}
```

The central store owns the canonical variants and prices. Both Shopify stores sell donation **tickets** at exact prices; `quantity` is always `1`:

| Donation (USD) | Central SKU |
|---|---|
| 20 | `MRS-TICKET-20` |
| 30 | `MRS-TICKET-30` |
| 50 | `MRS-TICKET-50` |
| 100 | `MRS-TICKET-100` |
| 250 | `MRS-TICKET-250` |
| 500 | `MRS-TICKET-500` |

**Amount rule:** the amount is compared in whole dollars. Only these six presets can be checked out; any other amount is refused with `400` and no checkout call. (The former `MRS-DONATION` US$1 × quantity convention is retired.)

The central store discards `context.amount_cents` without error. After payment the donor lands on the **Shopify thank-you page**; this site has no success page and receives no `session_id`. `cancel_url` returns to `/donation/cancelled`, which only redirects back to the campaign.

When captured and valid, `context` also contains the existing allowlisted attribution fields (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `utm_id`, `src`, `sck`, `csid`, `fbclid`, `gclid`, `ttclid`, `fbp`, `fbc`) and validated client context (`client_ip_address`, `client_user_agent`, `landing_page`). `utm_campaign` is the opaque hub alias, never the original ad name.

## Responses

| Status | Contract | Site behavior |
|---|---|---|
| `200` | `{ "status": "created", "attemptId": "…", "checkoutUrl": "https://…" }` | Accept only an HTTP(S) `checkoutUrl`; return it with the same `orderId`. |
| `202` | `{ "status": "in_progress", "retryAfterMs": 100 }` | Wait `retryAfterMs`, clamped to 100–5000 ms, then retry with the identical `idempotencyKey` and body. |
| `401` | Unauthorized | No retry; `502`. |
| `409` | Idempotency/state conflict | No retry; `502`. |
| `410` | Checkout attempt expired or no longer available | No retry; `502`. |
| `422` | Invalid request | No retry; `502`. |
| `503` | Temporarily unavailable | Retry with backoff, then `502`. |

Each request has an 8-second `AbortSignal.timeout`. Network errors/timeouts, `408`, `429` and all `5xx` responses use backoff of `400 ms × attempt`. There are at most three attempts in total. Other statuses and malformed `200` responses are not retried. Tests must mock `fetch`; do not call the real orchestrator, Meta or UTMify.

## History

Until December 2026 the site also had a direct Stripe Checkout flow (custom amounts, Stripe webhook, `/donation/success` verification). It was removed by owner decision; the site is now Shopify-only through the central.
