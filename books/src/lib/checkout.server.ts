import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { buildCheckout, checkBuyer, type CheckoutError, type CheckoutProduct } from "./checkout-rules";
import { paymentConfig } from "./config.server";
import { CONSENT_ACKNOWLEDGEMENT, CONSENT_IMMEDIATE, CONSENT_VERSION, type ConsentRecord } from "./consent";
import { orderStore } from "./orders.server";
import { countryName, eligibleCountries } from "./site";
import { SETTINGS_COLUMNS, toSettings } from "./site.server";
import { createStripeApi } from "./stripe-api";

const SKU = /^RF-(K\d{2}|\d{3})$/;

async function loadCheckout(userId: string, skus: string[]) {
  const valid = [...new Set(skus.filter((s) => SKU.test(s)))];
  const kits = await supabaseAdmin.from("kit_items").select("kit_sku,book_sku,position").in("kit_sku", valid).order("position");
  if (kits.error) throw new Error(kits.error.message);
  const kitMembers: Record<string, string[]> = {};
  for (const row of kits.data) kitMembers[row.kit_sku] = [...(kitMembers[row.kit_sku] ?? []), row.book_sku];
  const all = [...new Set([...valid, ...kits.data.map((k) => k.book_sku)])];

  const [products, manifest, owned, settings] = await Promise.all([
    supabaseAdmin.from("products").select("sku,kind,title,price_cents,currency,published,sales_enabled").in("sku", all),
    supabaseAdmin.rpc("book_asset_manifest"),
    supabaseAdmin.from("library_items").select("sku").eq("user_id", userId).is("revoked_at", null),
    supabaseAdmin.from("merchant_settings").select(SETTINGS_COLUMNS).maybeSingle(),
  ]);
  if (products.error || manifest.error || owned.error || settings.error) throw new Error("Could not load the checkout");

  const list: CheckoutProduct[] = products.data.map((p) => ({
    sku: p.sku,
    kind: p.kind === "kit" ? "kit" : "book",
    title: p.title,
    priceCents: p.price_cents,
    published: p.published,
    // Only fixed US-dollar prices are ever sold.
    salesEnabled: p.sales_enabled && p.currency === "USD",
  }));
  return {
    result: buildCheckout({
      skus,
      products: list,
      kitMembers,
      assets: manifest.data.map((a) => ({ sku: a.sku, format: a.format, sha256: a.sha256, bytes: a.bytes })),
      ownedSkus: owned.data.map((o) => o.sku),
    }),
    settings: toSettings(settings.data),
  };
}

export type CheckoutPreview = {
  lines: { sku: string; title: string; kind: string; priceCents: number; files: number }[];
  totalCents: number;
  errors: CheckoutError[];
  paymentsOpen: boolean;
  countries: { code: string; name: string }[];
  consent: { version: string; immediate: string; acknowledgement: string };
};

export async function previewCheckout(userId: string, skus: string[]): Promise<CheckoutPreview> {
  const { result, settings } = await loadCheckout(userId, skus);
  return {
    lines: result.lines.map((l) => ({ sku: l.sku, title: l.title, kind: l.kind, priceCents: l.priceCents, files: l.files.length })),
    totalCents: result.totalCents,
    errors: result.errors,
    paymentsOpen: paymentConfig().ok,
    countries: eligibleCountries(settings)
      .map((code) => ({ code, name: countryName(code) }))
      .sort((a, b) => a.name.localeCompare(b.name, "en")),
    consent: { version: CONSENT_VERSION, immediate: CONSENT_IMMEDIATE, acknowledgement: CONSENT_ACKNOWLEDGEMENT },
  };
}

export type StartCheckoutResult =
  | { ok: true; url: string | null; orderNumber: string }
  | { ok: false; errors: { code: string; message: string }[] };

export async function startCheckout(
  userId: string,
  email: string | null,
  input: { skus: string[]; country: string; consentImmediate: boolean; consentAcknowledgement: boolean; idempotencyKey: string },
): Promise<StartCheckoutResult> {
  const cfg = paymentConfig();
  if (!cfg.ok || !cfg.secretKey || !cfg.siteUrl) {
    return { ok: false, errors: [{ code: "payments_closed", message: "Checkout is closed: payment has not been set up for this shop." }] };
  }
  if (!email) return { ok: false, errors: [{ code: "email_required", message: "Your account has no email address." }] };

  const { result, settings } = await loadCheckout(userId, input.skus);
  const country = input.country.trim().toUpperCase();
  const errors = [
    ...result.errors,
    ...checkBuyer({
      country,
      eligibleCountries: eligibleCountries(settings),
      consentImmediate: input.consentImmediate,
      consentAcknowledgement: input.consentAcknowledgement,
    }),
  ];
  if (errors.length > 0) return { ok: false, errors };

  const policies = await supabaseAdmin.from("policies").select("slug,version");
  if (policies.error) throw new Error(policies.error.message);
  const consent: ConsentRecord = {
    version: CONSENT_VERSION,
    immediate: CONSENT_IMMEDIATE,
    acknowledgement: CONSENT_ACKNOWLEDGEMENT,
    acceptedAt: new Date().toISOString(),
    policyVersions: Object.fromEntries(policies.data.map((p) => [p.slug, p.version])),
  };

  const created = await supabaseAdmin.rpc("create_order", {
    p_user_id: userId,
    p_idempotency_key: input.idempotencyKey,
    p_email: email,
    p_country: country,
    p_consent: consent,
    p_items: result.lines.map((l) => ({
      sku: l.sku,
      title: l.title,
      kind: l.kind,
      price_cents: l.priceCents,
      licensed_skus: l.licensedSkus,
      files: l.files,
    })),
  });
  if (created.error) {
    const m = created.error.message;
    const message = m.includes("RF_RATE_LIMIT")
      ? "You have started several checkouts in the last hour. Please wait a while before trying again."
      : m.includes("RF_NOT_FOR_SALE") || m.includes("RF_PRICE_CHANGED")
        ? "Something in your bag changed while you were checking out. Please review your bag."
        : "We could not create your order. Nothing was charged.";
    console.error(`[checkout] create_order failed: ${m}`);
    return { ok: false, errors: [{ code: "order_failed", message }] };
  }
  const order = created.data;
  if (!order.order_number) return { ok: false, errors: [{ code: "order_failed", message: "We could not create your order. Nothing was charged." }] };
  if (order.status !== "pending") return { ok: true, url: null, orderNumber: order.order_number };
  if (order.checkout_url && order.checkout_expires_at && new Date(order.checkout_expires_at).getTime() > Date.now() + 60_000) {
    return { ok: true, url: order.checkout_url, orderNumber: order.order_number };
  }

  try {
    const session = await createStripeApi(cfg.secretKey).createCheckoutSession({
      orderId: order.id,
      orderNumber: order.order_number,
      customerEmail: email,
      lines: result.lines.map((l) => ({ title: l.title, priceCents: l.priceCents })),
      // Return addresses come from server configuration, never from the browser.
      successUrl: `${cfg.siteUrl}/orders/${order.order_number}`,
      cancelUrl: `${cfg.siteUrl}/checkout`,
      expiresAt: Math.floor(Date.now() / 1000) + 31 * 60,
    });
    if (session.livemode || !session.url) throw new Error("Stripe returned an unusable session");
    const { error } = await supabaseAdmin
      .from("orders")
      .update({
        stripe_session_id: session.id,
        checkout_url: session.url,
        checkout_expires_at: new Date(session.expires_at * 1000).toISOString(),
      })
      .eq("id", order.id);
    if (error) throw new Error(error.message);
    return { ok: true, url: session.url, orderNumber: order.order_number };
  } catch (e) {
    console.error(`[checkout] session failed for ${order.order_number}: ${e instanceof Error ? e.message : "unknown"}`);
    await orderStore.move(order.id, "failed", "checkout_unavailable");
    return { ok: false, errors: [{ code: "payment_page_failed", message: "The payment page could not be opened. Nothing was charged." }] };
  }
}
