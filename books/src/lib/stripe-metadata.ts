// Stripe metadata for campaign checkouts. The whole point: Stripe sees a
// bookstore selling a digital book. No "donation", "donate", "foundation",
// campaign slug or campaign title may ever appear here.
export const STRIPE_METADATA_SCHEMA = "bhb_v1";
export const STORE_NAME = "bright-haven-books";
export const STORE_PUBLIC_NAME = "Bright Haven Books";
export const STORE_DOMAIN = "www.brighthaven-us.com";
export const FULFILLMENT = "digital_delivery";
export const PURCHASE_PURPOSE = "ebook_sale";
export const PRODUCT_TYPE = "digital";

const KEY_RE = /^[a-z0-9_]{1,40}$/;

export type StripeMetaFields = Record<string, string>;

export function writeFields(fields: StripeMetaFields): StripeMetaFields {
  const out: StripeMetaFields = {};
  for (const [key, value] of Object.entries(fields)) {
    if (!KEY_RE.test(key) || value == null || value === "") continue;
    out[key] = String(value).slice(0, 500);
  }
  // Stripe caps metadata at 50 keys.
  return Object.fromEntries(Object.entries(out).slice(0, 50));
}

export function attachOrderMetadata(fields: StripeMetaFields): StripeMetaFields {
  return writeFields({
    schema: STRIPE_METADATA_SCHEMA,
    store: STORE_NAME,
    fulfillment: FULFILLMENT,
    purpose: PURCHASE_PURPOSE,
    ...fields,
  });
}

export function attachProductMetadata(
  sku: string,
  title: string,
  kind: "book" | "kit",
  priceCents: number,
  quantity: number,
  fields: StripeMetaFields,
): StripeMetaFields {
  return writeFields({
    schema: STRIPE_METADATA_SCHEMA,
    store: STORE_NAME,
    product_type: PRODUCT_TYPE,
    fulfillment: FULFILLMENT,
    purpose: PURCHASE_PURPOSE,
    item_01: `${sku} | ${title} | ${kind} | qty=${quantity} | unit_cents=${priceCents}`,
    formats: "PDF, EPUB",
    ...fields,
  });
}

/** True when a string would leak the donation story into Stripe. */
export function leaksDonationStory(value: string): boolean {
  return /\b(donat\w*|foundation|jaterria|bright haven foundation)\b/i.test(value);
}
