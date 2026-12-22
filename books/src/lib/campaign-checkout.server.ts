// Server side of the foundation-initiated campaign checkout. The foundation
// POSTs { idempotencyKey, lines, context }; this creates (or resumes) the
// order through the RPC and opens a hosted Stripe session that looks like a
// plain book purchase from Bright Haven Books.
import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  aliasToSlug,
  campaignTicketFromSku,
  consentFromPolicies,
  hashIdentifier,
  makePublicToken,
  sha256Hex,
  type CentralCheckoutStart,
} from "./campaign-rules";
import { centralCheckoutKey, paymentConfig, publicStoreUrl } from "./config.server";
import { createStripeApi, StripeError, type StripeSession } from "./stripe-api";
import { buildCampaignCheckoutParameters, campaignCoverUrl, officialStripeCheckoutUrl } from "./campaign-checkout";

export type CampaignStartResult =
  | { status: 200; body: { status: "created"; attemptId: string; checkoutUrl: string } }
  | { status: 202; body: { status: "in_progress"; retryAfterMs: number } }
  | { status: 401 | 409 | 410 | 422 | 429 | 502 | 503; body: { error: string } };

const FOUNDATION_ORIGIN_FALLBACK = "https://brighthavenfoundation.org";

async function policyVersions(): Promise<Record<string, number>> {
  const { data, error } = await supabaseAdmin.from("policies").select("slug,version");
  if (error) throw new Error(error.message);
  return Object.fromEntries((data ?? []).map((p) => [p.slug, p.version]));
}

async function loadMappedProduct(ticketCents: number) {
  const { data, error } = await supabaseAdmin
    .from("campaign_ticket_mappings")
    .select("sku")
    .eq("ticket_cents", ticketCents)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.sku) return null;
  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select("sku,kind,title,price_cents,published,sales_enabled,currency")
    .eq("sku", data.sku)
    .maybeSingle();
  if (productError) throw new Error(productError.message);
  return product;
}

async function openStripeSession(input: {
  orderId: string;
  orderNumber: string;
  line: { sku: string; title: string; kind: "book" | "kit"; priceCents: number };
  storeOrigin: string;
  successToken: string;
  cancelToken: string;
  utmCampaignAlias?: string;
  attribution?: Record<string, string | undefined>;
  secretKey: string;
}): Promise<StripeSession> {
  const params = buildCampaignCheckoutParameters({
    orderId: input.orderId,
    orderNumber: input.orderNumber,
    line: {
      ...input.line,
      quantity: 1,
      coverUrl: campaignCoverUrl(input.storeOrigin, input.line.sku),
    },
    storeOrigin: input.storeOrigin,
    successToken: input.successToken,
    cancelToken: input.cancelToken,
    utmCampaignAlias: input.utmCampaignAlias,
    attribution: input.attribution,
  });
  const api = createStripeApi(input.secretKey);
  return api.createCampaignCheckoutSession(params, `checkout-session:${input.orderId}`);
}

export async function startCampaignCheckout(
  payload: CentralCheckoutStart,
  opts: { authorization: string | null; clientIp: string | null; clientUserAgent: string | null },
): Promise<CampaignStartResult> {
  const expected = centralCheckoutKey();
  if (!expected || opts.authorization !== `Bearer ${expected}`) {
    return { status: 401, body: { error: "unauthorized" } };
  }
  const storeOrigin = publicStoreUrl() ?? paymentConfig().siteUrl;
  if (!storeOrigin) return { status: 503, body: { error: "store_url_not_configured" } };
  const payment = paymentConfig();
  if (!payment.ok || !payment.secretKey) return { status: 503, body: { error: "stripe_not_configured" } };

  const line = payload.lines[0];
  const ticketCents = campaignTicketFromSku(line.sku);
  if (!ticketCents || ticketCents !== payload.context.amount_cents) {
    return { status: 422, body: { error: "amount_mismatch" } };
  }
  let mapped;
  try {
    mapped = await loadMappedProduct(ticketCents);
  } catch (err) {
    console.error("[checkout/start] loadMappedProduct failed", { ticketCents, err: err instanceof Error ? err.message : String(err) });
    return { status: 502, body: { error: "product_lookup_failed" } };
  }
  if (!mapped || !mapped.published || !mapped.sales_enabled || mapped.price_cents !== ticketCents || mapped.currency !== "USD") {
    return { status: 422, body: { error: "ticket_not_for_sale" } };
  }

  const ctx = payload.context;
  const ip = ctx.client_ip_address ?? opts.clientIp ?? null;
  const ua = ctx.client_user_agent ?? opts.clientUserAgent ?? null;
  let ipHash, uaHash;
  try {
    ipHash = ip ? await hashIdentifier(ip, process.env["TRACKING_HASH_SECRET"] ?? "bright-haven") : "0".repeat(64);
    uaHash = ua ? await hashIdentifier(ua, process.env["TRACKING_HASH_SECRET"] ?? "bright-haven") : "0".repeat(64);
  } catch (err) {
    console.error("[checkout/start] hashIdentifier failed", { err: err instanceof Error ? err.message : String(err) });
    return { status: 502, body: { error: "hash_failed" } };
  }
  const alias = ctx.utm_campaign;
  const slug = aliasToSlug(alias);
  const sourceOrigin = FOUNDATION_ORIGIN_FALLBACK;

  let policies;
  try {
    policies = await policyVersions();
  } catch (err) {
    console.error("[checkout/start] policyVersions failed", { err: err instanceof Error ? err.message : String(err) });
    return { status: 502, body: { error: "policies_failed" } };
  }
  const consent = consentFromPolicies(policies);
  const termsVersion = consent.termsVersion ?? "2026-12-16.4";
  const termsHash = await sha256Hex(consent.snapshotHashInput);

  const hasClickSignal = Boolean(ctx.utm_source || ctx.fbclid || ctx.fbp || ctx.gclid || ctx.ttclid);
  const marketingConsent = hasClickSignal
    ? { granted: true, noticeVersion: "2026-12-16.4", decidedAt: new Date().toISOString(), choiceId: payload.idempotencyKey }
    : { granted: false, noticeVersion: "2026-12-16.4", decidedAt: new Date().toISOString(), choiceId: payload.idempotencyKey };

  const attribution: Record<string, string | undefined> = {
    utm_source: ctx.utm_source, utm_medium: ctx.utm_medium, utm_campaign: alias,
    utm_content: ctx.utm_content, utm_term: ctx.utm_term, utm_id: ctx.utm_id,
    src: ctx.src, sck: ctx.sck, csid: ctx.csid, fbclid: ctx.fbclid, gclid: ctx.gclid,
    ttclid: ctx.ttclid, fbp: ctx.fbp, fbc: ctx.fbc,
    landing_page: ctx.landing_page,
  };
  const checkoutContext = {
    channel: "campaign",
    source_origin: sourceOrigin,
    idempotency_key: payload.idempotencyKey,
    cancel_url: ctx.cancel_url,
    landing_page: ctx.landing_page ?? null,
    client_ip_address: ip,
    client_user_agent: ua,
    utm_campaign_alias: alias ?? null,
    attribution,
  };

  const { data, error } = await supabaseAdmin.rpc("create_campaign_order", {
    p_order_id: randomUUID(),
    p_buyer_id: randomUUID(),
    p_public_token: makePublicToken(),
    p_source_origin: sourceOrigin,
    p_idempotency_key: payload.idempotencyKey,
    p_campaign_slug: slug,
    p_campaign_title: alias ?? "General",
    p_ticket_cents: ticketCents,
    p_email: null as unknown as string,
    p_country: null as unknown as string,
    p_billing_country: null as unknown as string,
    p_card_country: null as unknown as string,
    p_consent: consent.record,
    p_checkout_context: checkoutContext,
    p_terms_version: termsVersion,
    p_terms_accepted_at: consent.record.acceptedAt,
    p_terms_snapshot_hash: termsHash,
    p_attribution: attribution,
    p_marketing_consent: marketingConsent,
    p_buyer_ip_hash: ipHash,
    p_buyer_ua_hash: uaHash,
    p_client_ip: ip as unknown as string,
    p_client_user_agent: ua as unknown as string,
  });
  if (error) {
    console.error("[checkout/start] create_campaign_order RPC failed", { sku: line.sku, ticketCents, message: error.message, code: (error as {code?:string}).code, hint: (error as {hint?:string}).hint });
    if (error.message.includes("RF_RATE_LIMIT")) return { status: 429, body: { error: "rate_limited" } };
    if (error.message.includes("RF_TICKET_UNMAPPED")) return { status: 422, body: { error: "ticket_unmapped" } };
    return { status: 502, body: { error: "order_creation_failed" } };
  }
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.order) return { status: 502, body: { error: "order_missing" } };
  const order = row.order;

  // Resume: a replayed pending order keeps its open Stripe session if present.
  if (row.replayed && order.stripe_session_id) {
    const api = createStripeApi(payment.secretKey);
    try {
      const session = await api.getSession(order.stripe_session_id);
      if (session.status === "open" && session.url && officialStripeCheckoutUrl(session.url)) {
        return { status: 200, body: { status: "created", attemptId: order.id, checkoutUrl: session.url } };
      }
    } catch {
      // fall through and open a fresh session
    }
  }

  const token = makePublicToken();
  try {
    const session = await openStripeSession({
      orderId: order.id,
      orderNumber: order.order_number ?? "",
      line: { sku: mapped.sku, title: mapped.title, kind: mapped.kind === "kit" ? "kit" : "book", priceCents: mapped.price_cents },
      storeOrigin,
      successToken: token,
      cancelToken: token,
      utmCampaignAlias: alias,
      attribution,
      secretKey: payment.secretKey,
    });
    if (!session.url || !officialStripeCheckoutUrl(session.url)) {
      return { status: 502, body: { error: "checkout_url_missing" } };
    }
    await supabaseAdmin.from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
    return { status: 200, body: { status: "created", attemptId: order.id, checkoutUrl: session.url } };
  } catch (err) {
    if (err instanceof StripeError) console.error("[checkout/start] Stripe session failed", { status: err.status, code: err.code, message: err.message, orderId: order.id });
    else console.error("[checkout/start] openStripeSession non-Stripe throw", { orderId: order.id, err: err instanceof Error ? err.message : String(err) });
    if (err instanceof StripeError && err.status === 429) return { status: 202, body: { status: "in_progress", retryAfterMs: 1000 } };
    if (err instanceof StripeError && err.status >= 500) return { status: 503, body: { error: "stripe_unavailable" } };
    return { status: 502, body: { error: "checkout_creation_failed" } };
  }
}

export function campaignAfterRedirect(token: string, cancelled: boolean): Response {
  const base = publicStoreUrl() ?? paymentConfig().siteUrl ?? "";
  const target = cancelled ? `${FOUNDATION_ORIGIN_FALLBACK}/donation/cancelled` : `${base}/checkout/receipt/${encodeURIComponent(token)}`;
  return new Response(null, { status: 303, headers: { Location: target, "Cache-Control": "no-store" } });
}

export function campaignPayBridgeHtml(storeOrigin: string, checkoutUrl: string): string {
  const safe = JSON.stringify(checkoutUrl);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Continue to secure payment | Bright Haven Books</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:system-ui,sans-serif;background:#F5F1E8;color:#14283F;display:grid;place-items:center;min-height:100vh}main{text-align:center;padding:2rem}h1{font-size:1.25rem}p{color:#4a5a6a}</style></head><body><main><h1>Continue to secure payment</h1><p>This is a one-time USD purchase of a digital book from Bright Haven Books, not a donation.</p></main><script>window.location.replace(${safe});</script></body></html>`;
}

export async function campaignPayBridge(token: string): Promise<Response> {
  const { data, error } = await supabaseAdmin
    .from("external_purchases")
    .select("order_id, orders(stripe_session_id)")
    .eq("public_token", token)
    .maybeSingle();
  if (error || !data) return new Response("Payment link not found", { status: 404 });
  const sessionId = (data.orders as { stripe_session_id?: string | null } | null)?.stripe_session_id ?? null;
  if (!sessionId) return new Response("Payment link not ready yet", { status: 202 });
  const api = createStripeApi(paymentConfig().secretKey ?? "");
  const session = await api.getSession(sessionId);
  if (!session.url || !officialStripeCheckoutUrl(session.url)) return new Response("Payment link expired", { status: 410 });
  const origin = publicStoreUrl() ?? paymentConfig().siteUrl ?? "";
  return new Response(campaignPayBridgeHtml(origin, session.url), {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
