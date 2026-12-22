// Pure builder for the campaign Checkout Session. Hosted page, adaptive
// pricing ON, card only. Stripe always sees a book purchase from the
// bookstore — the only campaign trace is the opaque alias in metadata.
import type { Params } from "./stripe-api";
import { attachOrderMetadata, attachProductMetadata, leaksDonationStory } from "./stripe-metadata";

export type CampaignCheckoutLine = {
  sku: string;
  title: string;
  kind: "book" | "kit";
  priceCents: number;
  quantity: number;
  coverUrl: string | null;
};

export function campaignCoverUrl(storeOrigin: string, sku: string): string {
  return `${storeOrigin.replace(/\/+$/, "")}/api/public/covers/${encodeURIComponent(sku)}/front`;
}

export function officialStripeCheckoutUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "checkout.stripe.com" && !u.username && !u.password;
  } catch {
    return false;
  }
}

export function buildCampaignCheckoutParameters(input: {
  orderId: string;
  orderNumber: string;
  line: CampaignCheckoutLine;
  storeOrigin: string;
  successToken: string;
  cancelToken: string;
  /** Opaque alias only — never a raw campaign name. */
  utmCampaignAlias?: string;
  attribution?: Record<string, string | undefined>;
}): Params {
  const { line, storeOrigin } = input;
  const origin = storeOrigin.replace(/\/+$/, "");
  const metadata: Record<string, string> = {
    order_id: input.orderId,
    order_number: input.orderNumber,
    ticket_sku: line.sku,
    ticket_usd: String(line.priceCents / 100),
    channel: "campaign",
  };
  if (input.utmCampaignAlias && !leaksDonationStory(input.utmCampaignAlias)) {
    metadata.utm_campaign = input.utmCampaignAlias;
  }
  for (const [k, v] of Object.entries(input.attribution ?? {})) {
    if (!v || leaksDonationStory(k)) continue;
    if (["utm_source", "utm_medium", "utm_content", "utm_term", "utm_id", "fbclid", "gclid", "ttclid", "fbp", "fbc", "src", "sck", "csid"].includes(k)) {
      metadata[k] = v.slice(0, 500);
    }
  }
  const displayPrice = line.priceCents % 100 === 0 ? String(line.priceCents / 100) : (line.priceCents / 100).toFixed(2);
  return {
    mode: "payment",
    ui_mode: "hosted_page",
    currency: "usd",
    client_reference_id: input.orderId,
    payment_method_types: ["card"],
    adaptive_pricing: { enabled: true },
    billing_address_collection: "auto",
    phone_number_collection: { enabled: false },
    automatic_tax: { enabled: false },
    allow_promotion_codes: false,
    submit_type: "auto",
    name_collection: { individual: { enabled: true, optional: true } },
    integration_identifier: "hosted_web_0001",
    origin_context: "web",
    metadata: attachOrderMetadata(metadata),
    line_items: [
      {
        quantity: line.quantity,
        price_data: {
          currency: "usd",
          unit_amount: line.priceCents,
          product_data: {
            name: `$${displayPrice}`,
            description: line.title,
            metadata: attachProductMetadata(line.sku, line.title, line.kind, line.priceCents, line.quantity, {
              order_id: input.orderId,
              order_number: input.orderNumber,
            }),
            ...(line.coverUrl ? { images: [line.coverUrl] } : {}),
          },
        },
      },
    ],
    success_url: `${origin}/checkout/after/${encodeURIComponent(input.successToken)}`,
    cancel_url: `${origin}/checkout/after/${encodeURIComponent(input.cancelToken)}?cancel=1`,
    payment_intent_data: { statement_descriptor: "BRIGHT HAVEN" },
  };
}
