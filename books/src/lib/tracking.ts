// Pure tracking payload builders for Bright Haven Books. No env, no network:
// the server processor supplies verified values and sends them.
import { sha256Hex } from "./campaign-rules";
import type { CampaignAttribution } from "./campaign-rules";

export type TrackingOrder = {
  id: string;
  order_number: string | null;
  customer_email: string | null;
  total_cents: number;
  currency: string;
  paid_at: string | null;
  created_at: string;
  checkout_context: Record<string, unknown> | null;
};

export type TrackingItem = { sku: string; title: string; price_cents: number };

export type TrackingPurchase = {
  id: string;
  order_id: string;
  ebook_sku: string;
  attribution: CampaignAttribution | Record<string, unknown> | null;
  client_ip: string | null;
  client_user_agent: string | null;
  source_origin: string;
};

export type TrackingEventKind = "purchase" | "refund" | "chargeback";

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

export function trackingBillingCountry(ctx: Record<string, unknown> | null): string | null {
  const billing = asRecord(ctx?.["billingCountry"]) ?? asRecord(ctx?.["billing"]);
  const c = str(billing?.["country"]);
  return c && /^[A-Z]{2}$/.test(c) ? c : null;
}

function attributionRecord(p: TrackingPurchase): Record<string, string> {
  const rec = asRecord(p.attribution) ?? {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (typeof v === "string" && v.trim()) out[k] = v.slice(0, 500);
  }
  return out;
}

export function buildUtmifyPayload(input: {
  order: TrackingOrder;
  purchase: TrackingPurchase;
  items: TrackingItem[];
  gatewayFeeCents: number;
}): Record<string, unknown> {
  const { order, purchase, items, gatewayFeeCents } = input;
  if (!Number.isInteger(gatewayFeeCents) || gatewayFeeCents < 0 || gatewayFeeCents > order.total_cents) {
    throw new Error("gateway fee must be a whole amount between 0 and the order total");
  }
  const first = items[0];
  if (!first) throw new Error("order has no items");
  const attr = attributionRecord(purchase);
  const tracking: Record<string, string | null> = {
    src: attr.src ?? null,
    sck: attr.sck ?? null,
    utm_source: attr.utm_source ?? null,
    utm_medium: attr.utm_medium ?? null,
    utm_campaign: attr.utm_campaign ?? null,
    utm_content: attr.utm_content ?? null,
    utm_term: attr.utm_term ?? null,
    utm_id: attr.utm_id ?? null,
  };
  return {
    orderId: order.id,
    platform: "Bright Haven Books",
    paymentStatus: "paid",
    paymentMethod: "card",
    currency: "USD",
    createdAt: order.created_at,
    updatedAt: order.paid_at ?? order.created_at,
    customer: {
      name: "Not supplied",
      email: order.customer_email ?? null,
      phone: null,
      document: null,
      country: trackingBillingCountry(order.checkout_context),
      state: null,
      city: null,
      street: null,
      number: null,
      complement: null,
      zipcode: null,
    },
    trackingParameters: tracking,
    products: [
      {
        id: first.sku,
        name: first.title,
        quantity: 1,
        priceInCents: order.total_cents,
      },
    ],
    commission: {
      totalPriceInCents: order.total_cents,
      gatewayFeeInCents: gatewayFeeCents,
      userCommissionInCents: order.total_cents - gatewayFeeCents,
      currency: "USD",
    },
    isTest: true,
  };
}

export async function buildMetaPurchasePayload(input: {
  order: TrackingOrder;
  purchase: TrackingPurchase;
  items: TrackingItem[];
  hashSecret: string;
}): Promise<Record<string, unknown>> {
  const { order, purchase, items } = input;
  if (!order.paid_at) throw new Error("order is not paid yet");
  if (Date.now() - Date.parse(order.paid_at) > 7 * 24 * 60 * 60 * 1000) {
    throw new Error("order is older than the Meta 7-day CAPI window");
  }
  const first = items[0];
  if (!first) throw new Error("order has no items");
  const attr = attributionRecord(purchase);
  const userData: Record<string, unknown> = {};
  if (order.customer_email) userData.em = [await sha256Hex(order.customer_email.trim().toLowerCase())];
  userData.external_id = [await sha256Hex(purchase.id)];
  if (purchase.client_ip) userData.client_ip_address = purchase.client_ip;
  if (purchase.client_user_agent) userData.client_user_agent = purchase.client_user_agent;
  if (attr.fbc) userData.fbc = attr.fbc;
  if (attr.fbp) userData.fbp = attr.fbp;
  const custom: Record<string, unknown> = {
    value: order.total_cents / 100,
    currency: "USD",
    content_name: first.title,
    content_ids: [first.sku],
    content_type: "product",
    contents: [{ id: first.sku, quantity: 1 }],
  };
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "src", "sck", "csid"]) {
    if (attr[key]) custom[key] = attr[key];
  }
  const pageUrl = str((asRecord(purchase.attribution)?.["page_url"] as string | undefined) ?? null) ?? `${purchase.source_origin}/campaigns`;
  return {
    event_name: "Purchase",
    action_source: "website",
    event_time: Math.floor(Date.parse(order.paid_at) / 1000),
    event_id: `purchase:${order.id}`,
    event_source_url: pageUrl,
    user_data: userData,
    custom_data: custom,
  };
}

export async function sendMetaEvent(
  pixelId: string,
  accessToken: string,
  payload: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; status: number; text: string }> {
  const res = await fetchImpl(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: [payload], access_token: accessToken }),
  });
  const text = await res.text().catch(() => "");
  if (!res.ok) throw new Error(`meta ${res.status}: ${text.slice(0, 200)}`);
  return { ok: true, status: res.status, text };
}

export async function sendUtmifyOrder(
  apiToken: string,
  payload: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; status: number; text: string }> {
  const res = await fetchImpl("https://api.utmify.com.br/api-credentials/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-token": apiToken },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  const text = await res.text().catch(() => "");
  if (!res.ok) throw new Error(`utmify ${res.status}: ${text.slice(0, 200)}`);
  return { ok: true, status: res.status, text };
}
