import { describe, expect, it } from "vitest";

import { buildCampaignCheckoutParameters, officialStripeCheckoutUrl } from "@/lib/campaign-checkout";
import { centralCheckoutStartSchema } from "@/lib/campaign-rules";
import { FULFILLMENT, leaksDonationStory } from "@/lib/stripe-metadata";
import { checkoutSessionParams } from "@/lib/stripe-api";
import { buildMetaPurchasePayload, buildUtmifyPayload, type TrackingOrder, type TrackingPurchase } from "@/lib/tracking";

const order: TrackingOrder = {
  id: "11111111-1111-4111-8111-111111111111",
  order_number: "BH-1001",
  customer_email: "Buyer@Example.com",
  total_cents: 3000,
  currency: "USD",
  paid_at: new Date().toISOString(),
  created_at: new Date(Date.now() - 60_000).toISOString(),
  checkout_context: { billingCountry: { country: "BR" } },
};
const purchase: TrackingPurchase = {
  id: "22222222-2222-4222-8222-222222222222",
  order_id: order.id,
  ebook_sku: "RF-002",
  attribution: {
    utm_source: "facebook",
    utm_medium: "cpc",
    utm_campaign: "bh-sale-2026",
    utm_id: "12024",
    fbclid: "IwAR123",
    fbc: "fb.1.1700000000000.IwAR123",
    fbp: "fb.1.1700000000000.123456789",
    page_url: "https://brighthavenfoundation.org/campaigns/test",
  },
  client_ip: "203.0.113.10",
  client_user_agent: "Mozilla/5.0",
  source_origin: "https://brighthavenfoundation.org",
};
const items = [{ sku: "RF-002", title: "The Velvet Queue", price_cents: 3000 }];

describe("utmify payload", () => {
  it("carries UTMs, book product and fee split, no secrets", () => {
    const payload = buildUtmifyPayload({ order, purchase, items, gatewayFeeCents: 117 }) as any;
    expect(payload.platform).toBe("Bright Haven Books");
    expect(payload.paymentStatus).toBe("paid");
    expect(payload.currency).toBe("USD");
    expect(payload.customer.country).toBe("BR");
    expect(payload.products).toEqual([{ id: "RF-002", name: "The Velvet Queue", quantity: 1, priceInCents: 3000 }]);
    expect(payload.commission).toEqual({ totalPriceInCents: 3000, gatewayFeeInCents: 117, userCommissionInCents: 2883, currency: "USD" });
    expect(payload.trackingParameters.utm_campaign).toBe("bh-sale-2026");
    expect(payload.trackingParameters.fbclid).toBeUndefined();
    expect(JSON.stringify(payload)).not.toMatch(/donation|foundation|jaterria/i);
  });
  it("rejects fee outside 0..total and empty items", () => {
    expect(() => buildUtmifyPayload({ order, purchase, items, gatewayFeeCents: 3001 })).toThrow();
    expect(() => buildUtmifyPayload({ order, purchase, items: [], gatewayFeeCents: 0 })).toThrow();
  });
});

describe("meta CAPI payload", () => {
  it("hashes email, keeps fbc/fbp, stable event id, only allowlisted UTMs", async () => {
    const payload = await buildMetaPurchasePayload({ order, purchase, items, hashSecret: "test-secret-32-chars-long-enough" }) as any;
    expect(payload.event_name).toBe("Purchase");
    expect(payload.event_id).toBe(`purchase:${order.id}`);
    expect(payload.user_data.em).toHaveLength(1);
    expect(payload.user_data.em[0]).toMatch(/^[a-f0-9]{64}$/);
    expect(payload.user_data.fbc).toBe("fb.1.1700000000000.IwAR123");
    expect(payload.user_data.fbp).toBe("fb.1.1700000000000.123456789");
    expect(payload.custom_data.value).toBe(30);
    expect(payload.custom_data.currency).toBe("USD");
    expect(payload.custom_data.utm_campaign).toBe("bh-sale-2026");
    expect(payload.custom_data.fbclid).toBeUndefined();
    expect(payload.custom_data.content_ids).toEqual(["RF-002"]);
    expect(JSON.stringify(payload)).not.toMatch(/Buyer@Example/);
  });
  it("rejects unpaid and >7 day old orders", async () => {
    await expect(buildMetaPurchasePayload({ order: { ...order, paid_at: null }, purchase, items, hashSecret: "x" })).rejects.toThrow();
    await expect(buildMetaPurchasePayload({ order: { ...order, paid_at: new Date(Date.now() - 8 * 864e5).toISOString() }, purchase, items, hashSecret: "x" })).rejects.toThrow();
  });
});

describe("campaign checkout isolation", () => {
  const params = (alias?: string) => buildCampaignCheckoutParameters({
    orderId: order.id, orderNumber: "BH-1001",
    line: { sku: "RF-002", title: "The Velvet Queue", kind: "book", priceCents: 3000, quantity: 1, coverUrl: "https://brighthaven-us.com/api/public/covers/RF-002/front" },
    storeOrigin: "https://brighthaven-us.com",
    successToken: "tok_success_1234567890abcdef", cancelToken: "tok_cancel_1234567890abcdef",
    utmCampaignAlias: alias,
    attribution: { utm_source: "facebook", utm_campaign: "Help Jaterria Survive", fbclid: "IwAR123", fbc: "fb.1.1.IwAR123" },
  }) as any;

  it("hosted page, adaptive pricing ON, card only, BRIGHT HAVEN descriptor", () => {
    const p = params("bh-sale-2026");
    expect(p.mode).toBe("payment");
    expect(p.ui_mode).toBe("hosted_page");
    expect(p.adaptive_pricing).toEqual({ enabled: true });
    expect(p.payment_method_types).toEqual(["card"]);
    expect(p.payment_intent_data.statement_descriptor).toBe("BRIGHT HAVEN");
    expect(p.statement_descriptor).toBeUndefined();
    expect(p.success_url).toContain("/checkout/after/tok_success_1234567890abcdef");
    expect(p.cancel_url).toContain("/checkout/after/tok_cancel_1234567890abcdef?cancel=1");
    expect(p.metadata.fulfillment).toBe(FULFILLMENT);
    expect(p.metadata.fulfillment).toBe("digital_delivery");
  });
  it("keeps opaque alias, drops raw donation-story campaign name", () => {
    const p = params("bh-sale-2026");
    expect(p.metadata.utm_campaign).toBe("bh-sale-2026");
    const json = JSON.stringify(p);
    expect(json).not.toMatch(/jaterria|foundation/i);
    expect(json).not.toMatch(/donat/i);
    const leaky = params("donation-campaign");
    expect(leaky.metadata.utm_campaign).toBeUndefined();
  });
  it("store checkout keeps adaptive pricing OFF", () => {
    const p = checkoutSessionParams({ orderId: order.id, orderNumber: "BH-1001", customerEmail: "b@example.com", lines: [{ title: "The Velvet Queue", priceCents: 3000 }], successUrl: "https://brighthaven-us.com/success", cancelUrl: "https://brighthaven-us.com", expiresAt: Math.floor(Date.now() / 1000) + 3600 } as any);
    expect(p.adaptive_pricing).toEqual({ enabled: false });
  });
  it("leaksDonationStory flags donation/foundation/jaterria, not book aliases", () => {
    expect(leaksDonationStory("Help Jaterria Survive")).toBe(true);
    expect(leaksDonationStory("Bright Haven Foundation")).toBe(true);
    expect(leaksDonationStory("bh-sale-2026")).toBe(false);
  });
  it("officialStripeCheckoutUrl only accepts checkout.stripe.com https", () => {
    expect(officialStripeCheckoutUrl("https://checkout.stripe.com/c/pay/abc")).toBe(true);
    expect(officialStripeCheckoutUrl("https://evil.example/pay")).toBe(false);
    expect(officialStripeCheckoutUrl("http://checkout.stripe.com/c/pay/abc")).toBe(false);
  });
});

describe("central checkout start schema (long UTMs, mobile/desktop)", () => {
  const base = {
    idempotencyKey: "ord_0123456789abcdef0123456789abcdef",
    lines: [{ sku: "MRS-TICKET-30", quantity: 1 }],
    context: {
      amount_cents: 3000, currency: "usd", cancel_url: "https://brighthavenfoundation.org/donation/cancelled",
      utm_source: "facebook", utm_medium: "cpc",
      utm_campaign: "bh-" + "x".repeat(200),
      utm_content: "long-" + "y".repeat(200),
      fbclid: "IwAR" + "z".repeat(250),
      fbc: "fb.1.1700000000000.IwAR123",
      fbp: "fb.1.1700000000000.123",
    },
  };
  it("accepts long UTMs/fbclid", () => {
    expect(centralCheckoutStartSchema.safeParse(base).success).toBe(true);
  });
  it("strips control chars and rejects unknown keys / wrong amount type", () => {
    const ok = centralCheckoutStartSchema.safeParse({ ...base, context: { ...base.context, utm_source: "face\u0001book" } });
    expect(ok.success).toBe(true);
    if (ok.success) expect((ok.data.context as any).utm_source).toBe("facebook");
    expect(centralCheckoutStartSchema.safeParse({ ...base, context: { ...base.context, donation_name: "x" } }).success).toBe(false);
    expect(centralCheckoutStartSchema.safeParse({ ...base, lines: [{ sku: "RF-002", quantity: 2 }] }).success).toBe(false);
  });
});
