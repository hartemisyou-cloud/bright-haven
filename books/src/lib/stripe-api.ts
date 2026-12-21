// Minimal Stripe REST client over fetch. It never reads the environment: the caller passes
// a key that config.server.ts has already confirmed to be a test key.

export type StripeCharge = {
  id: string;
  amount_refunded: number;
  billing_details?: { address?: { country?: string | null } | null } | null;
  payment_method_details?: { card?: { country?: string | null } | null } | null;
};

export type StripeIntent = {
  id: string;
  status: string;
  amount: number;
  amount_received: number;
  currency: string;
  capture_method: string;
  livemode: boolean;
  metadata: Record<string, string>;
  latest_charge: StripeCharge | string | null;
  last_payment_error?: { code?: string; decline_code?: string } | null;
};

export type StripeSession = {
  id: string;
  status: string | null;
  payment_status: string;
  livemode: boolean;
  currency: string | null;
  amount_total: number | null;
  client_reference_id: string | null;
  metadata: Record<string, string> | null;
  url: string | null;
  expires_at: number;
  payment_intent: StripeIntent | string | null;
  customer_details?: { address?: { country?: string | null } | null } | null;
};

export type StripeRefund = {
  id: string;
  amount: number;
  status: string | null;
  payment_intent: string | null;
  metadata: Record<string, string> | null;
};

export class StripeError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

export type Params = { [key: string]: string | number | boolean | Params | (string | Params)[] };

export function formEncode(params: Params, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(params)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) {
      v.forEach((item, i) => {
        if (typeof item === "object") out.push(...formEncode(item, `${key}[${i}]`));
        else out.push(`${encodeURIComponent(`${key}[${i}]`)}=${encodeURIComponent(item)}`);
      });
    } else if (typeof v === "object") out.push(...formEncode(v, key));
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

export type CheckoutSessionInput = {
  orderId: string;
  orderNumber: string;
  customerEmail: string;
  lines: { title: string; priceCents: number }[];
  successUrl: string;
  cancelUrl: string;
  expiresAt: number;
};

export function checkoutSessionParams(i: CheckoutSessionInput): Params {
  return {
    mode: "payment",
    currency: "usd",
    client_reference_id: i.orderId,
    customer_email: i.customerEmail,
    ui_mode: "hosted_page",
    billing_address_collection: "auto",
    phone_number_collection: { enabled: false },
    automatic_tax: { enabled: false },
    allow_promotion_codes: false,
    submit_type: "auto",
    name_collection: { individual: { enabled: true, optional: true } },
    origin_context: "web",
    adaptive_pricing: { enabled: false },
    // Cards (which carry Apple Pay and Google Pay) and Link; both allow a manual capture.
    payment_method_types: ["card", "link"],
    payment_intent_data: {
      capture_method: "manual",
      metadata: { order_id: i.orderId, order_number: i.orderNumber },
    },
    metadata: { order_id: i.orderId, order_number: i.orderNumber },
    line_items: i.lines.map((l) => ({
      quantity: 1,
      price_data: { currency: "usd", unit_amount: l.priceCents, product_data: { name: l.title } },
    })),
    success_url: i.successUrl,
    cancel_url: i.cancelUrl,
    expires_at: i.expiresAt,
  };
}

export interface StripeApi {
  createCheckoutSession(input: CheckoutSessionInput): Promise<StripeSession>;
  getSession(id: string): Promise<StripeSession>;
  getIntent(id: string): Promise<StripeIntent>;
  captureIntent(id: string, amountCents: number, idempotencyKey: string): Promise<StripeIntent>;
  cancelIntent(id: string, idempotencyKey: string): Promise<StripeIntent>;
  listRefunds(paymentIntentId: string): Promise<StripeRefund[]>;
  createRefund(input: { paymentIntentId: string; amountCents: number; orderId: string; refundRowId: string }): Promise<StripeRefund>;
  ping(): Promise<void>;
  createCampaignCheckoutSession(params: Params, idempotencyKey: string): Promise<StripeSession>;
  getAccount(): Promise<Record<string, unknown>>;
  expireSession(id: string): Promise<StripeSession>;
}

export function createStripeApi(secretKey: string, fetchImpl: typeof fetch = fetch): StripeApi {
  async function call<T>(method: "GET" | "POST", path: string, params?: Params, idempotencyKey?: string): Promise<T> {
    const encoded = params ? formEncode(params).join("&") : "";
    const url = `https://api.stripe.com/v1${path}${method === "GET" && encoded ? `?${encoded}` : ""}`;
    const res = await fetchImpl(url, {
      method,
      headers: {
        Authorization: `Bearer ${secretKey}`,
        ...(method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      ...(method === "POST" ? { body: encoded } : {}),
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const err = body && typeof body === "object" && "error" in body ? (body.error as { message?: string; code?: string }) : {};
      throw new StripeError(res.status, err.message ?? `Stripe request failed (${res.status})`, err.code);
    }
    return body as T;
  }
  return {
    createCheckoutSession: (i) => call("POST", "/checkout/sessions", checkoutSessionParams(i), `checkout-${i.orderId}`),
    getSession: (id) => call("GET", `/checkout/sessions/${encodeURIComponent(id)}`, { expand: ["payment_intent.latest_charge"] }),
    getIntent: (id) => call("GET", `/payment_intents/${encodeURIComponent(id)}`, { expand: ["latest_charge"] }),
    captureIntent: (id, amountCents, key) =>
      call("POST", `/payment_intents/${encodeURIComponent(id)}/capture`, { amount_to_capture: amountCents, expand: ["latest_charge"] }, key),
    cancelIntent: (id, key) =>
      call("POST", `/payment_intents/${encodeURIComponent(id)}/cancel`, { cancellation_reason: "abandoned", expand: ["latest_charge"] }, key),
    listRefunds: async (pi) => (await call<{ data: StripeRefund[] }>("GET", "/refunds", { payment_intent: pi, limit: 100 })).data,
    createRefund: (i) =>
      call(
        "POST",
        "/refunds",
        { payment_intent: i.paymentIntentId, amount: i.amountCents, metadata: { order_id: i.orderId, refund_row: i.refundRowId } },
        `refund-${i.refundRowId}`,
      ),
    ping: async () => {
      await call("GET", "/payment_intents", { limit: 1 });
    },
    createCampaignCheckoutSession: (params, key) => call("POST", "/checkout/sessions", params, key),
    getAccount: () => call("GET", "/account"),
    expireSession: (id) => call("POST", `/checkout/sessions/${encodeURIComponent(id)}/expire`),
  };
}
