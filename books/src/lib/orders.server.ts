import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { paymentConfig, siteUrl } from "./config.server";
import type { ConsentRecord } from "./consent";
import { enqueueEmail, processEmailQueue } from "./email.server";
import { orderConfirmationEmail } from "./email-templates";
import { reconcileOrder, type OrderRecord, type OrderStore, type ReconcileOutcome } from "./fulfilment";
import { statusesBefore, type OrderStatus } from "./payment-rules";
import { eligibleCountries, fillTokens } from "./site";
import { SETTINGS_COLUMNS, toSettings } from "./site.server";
import { createStripeApi } from "./stripe-api";
import { drainTrackingOutbox } from "./tracking.server";
import type { EventLog, OrderRef, StripeEvent } from "./webhook";

async function settings() {
  const { data, error } = await supabaseAdmin.from("merchant_settings").select(SETTINGS_COLUMNS).maybeSingle();
  if (error) throw new Error(`settings: ${error.message}`);
  return toSettings(data);
}

export async function queueOrderConfirmation(orderId: string): Promise<void> {
  const site = siteUrl();
  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("id,order_number,paid_at,total_cents,country,customer_email,consent,contract_snapshot,order_items(title,price_cents,files)")
    .eq("id", orderId)
    .maybeSingle();
  if (error) throw new Error(`order email: ${error.message}`);
  if (!order || !order.customer_email || !order.order_number || !order.paid_at || !site) return;
  const consent = order.consent as Partial<ConsentRecord> | null;
  const snapshot = order.contract_snapshot && typeof order.contract_snapshot === "object" && !Array.isArray(order.contract_snapshot)
    ? order.contract_snapshot : null;
  const snapshotMerchant = snapshot?.["merchant"];
  const merchant = snapshotMerchant && typeof snapshotMerchant === "object" && !Array.isArray(snapshotMerchant)
    ? toSettings(snapshotMerchant as unknown as Parameters<typeof toSettings>[0]) : await settings();
  const rawPolicies = snapshot?.["policies"];
  const contractPolicies = Array.isArray(rawPolicies) ? rawPolicies.flatMap((p) => {
    if (!p || typeof p !== "object" || Array.isArray(p) || typeof p["title"] !== "string" || typeof p["body"] !== "string" || typeof p["version"] !== "number") return [];
    return [{ title: p["title"], version: p["version"], body: fillTokens(p["body"], merchant) }];
  }) : [];

  await enqueueEmail({
    dedupeKey: `order-confirmation:${order.id}`,
    kind: "order_confirmation",
    to: order.customer_email,
    orderId: order.id,
    content: orderConfirmationEmail({
      orderNumber: order.order_number,
      paidAt: order.paid_at,
      totalCents: order.total_cents,
      country: order.country ?? "",
      items: order.order_items.map((i) => ({
        title: i.title,
        priceCents: i.price_cents,
        files: Array.isArray(i.files)
          ? i.files.flatMap((f) =>
              f && typeof f === "object" && !Array.isArray(f) && typeof f["title"] === "string" && typeof f["format"] === "string"
                ? [{ title: f["title"], format: f["format"] }]
                : [],
            )
          : [],
      })),
      consent:
        consent && consent.version && consent.immediate && consent.acknowledgement && consent.acceptedAt
          ? { version: consent.version, immediate: consent.immediate, acknowledgement: consent.acknowledgement, acceptedAt: consent.acceptedAt }
          : null,
      policyVersions: consent?.policyVersions ?? {},
      siteUrl: site,
      settings: merchant,
      contractPolicies,
    }),
  });
}

export const orderStore: OrderStore = {
  async getOrder(id) {
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select("id,status,total_cents,country,stripe_session_id,stripe_payment_intent_id")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`order: ${error.message}`);
    if (!data) return null;
    const record: OrderRecord = {
      id: data.id,
      status: data.status as OrderStatus,
      totalCents: data.total_cents,
      country: data.country,
      stripeSessionId: data.stripe_session_id,
      stripePaymentIntentId: data.stripe_payment_intent_id,
    };
    return record;
  },
  async eligibleCountries() {
    return eligibleCountries(await settings());
  },
  async move(id, to, reason) {
    const { data, error } = await supabaseAdmin
      .from("orders")
      .update({ status: to, failure_reason: reason })
      .eq("id", id)
      .in("status", statusesBefore(to))
      .select("id");
    if (error) throw new Error(`move: ${error.message}`);
    return data.length > 0;
  },
  async notePaymentIntent(id, paymentIntentId) {
    const { error } = await supabaseAdmin.from("orders").update({ stripe_payment_intent_id: paymentIntentId }).eq("id", id);
    if (error) throw new Error(`payment intent: ${error.message}`);
  },
  async flagReview(id, note) {
    const { error } = await supabaseAdmin.from("orders").update({ needs_review: true, review_note: note }).eq("id", id);
    if (error) throw new Error(`review: ${error.message}`);
  },
  async claimCapture(id) {
    const { data, error } = await supabaseAdmin.rpc("claim_order_capture", { p_order_id: id });
    if (error) throw new Error(`claim: ${error.message}`);
    return data === "ok";
  },
  async fulfil(id, paymentIntentId, billingCountry, cardCountry) {
    const { data, error } = await supabaseAdmin.rpc("fulfil_order", {
      p_order_id: id,
      p_payment_intent: paymentIntentId,
      p_billing_country: billingCountry,
      p_card_country: cardCountry ?? "",
    });
    if (error) throw new Error(`fulfil: ${error.message}`);
    return data === "fulfilled" ? "fulfilled" : "already";
  },
  async recordRefund(orderId, refund) {
    // A refund started in /admin already has a row (matched by its id in Stripe metadata).
    if (refund.refundRowId && /^[0-9a-f-]{36}$/.test(refund.refundRowId)) {
      const { data, error } = await supabaseAdmin
        .from("refunds")
        .update({ stripe_refund_id: refund.stripeRefundId, status: refund.status })
        .eq("id", refund.refundRowId)
        .eq("order_id", orderId)
        .select("id");
      if (error) throw new Error(`refund: ${error.message}`);
      if (data.length > 0) return;
    }
    const existing = await supabaseAdmin.from("refunds").select("id").eq("stripe_refund_id", refund.stripeRefundId).maybeSingle();
    if (existing.error) throw new Error(`refund: ${existing.error.message}`);
    const { error } = existing.data
      ? await supabaseAdmin.from("refunds").update({ status: refund.status }).eq("id", existing.data.id)
      : await supabaseAdmin.from("refunds").insert({
          order_id: orderId,
          stripe_refund_id: refund.stripeRefundId,
          amount_cents: refund.amountCents,
          status: refund.status,
          reason: "Recorded from Stripe",
        });
    if (error) throw new Error(`refund: ${error.message}`);
  },
  async applyRefund(orderId, confirmedCents) {
    const { data, error } = await supabaseAdmin.rpc("apply_order_refund", { p_order_id: orderId, p_refunded_cents: confirmedCents });
    if (error) throw new Error(`apply refund: ${error.message}`);
    return data ?? "none";
  },
  queueConfirmation: queueOrderConfirmation,
};

/** Reconciles one order against Stripe. Throws when payments are not configured. */
export async function reconcile(orderId: string): Promise<ReconcileOutcome> {
  const cfg = paymentConfig();
  if (!cfg.secretKey) throw new Error("Payments are not configured");
  const outcome = await reconcileOrder({ stripe: createStripeApi(cfg.secretKey), store: orderStore }, orderId);
  try {
    await processEmailQueue();
  } catch (e) {
    console.error(`[email] queue run failed: ${e instanceof Error ? e.message : "unknown"}`);
  }
  try {
    await drainTrackingOutbox();
  } catch (e) {
    console.error(`[tracking] outbox drain failed: ${e instanceof Error ? e.message : "unknown"}`);
  }
  return outcome;
}

export async function resolveOrderId(ref: OrderRef): Promise<string | null> {
  if (ref.orderId && /^[0-9a-f-]{36}$/.test(ref.orderId)) {
    const { data, error } = await supabaseAdmin.from("orders").select("id,stripe_session_id").eq("id", ref.orderId).maybeSingle();
    if (error) throw new Error(error.message);
    if (data) {
      // An event may only speak for an order through the session we created for it.
      if (ref.sessionId && data.stripe_session_id && data.stripe_session_id !== ref.sessionId) return null;
      return data.id;
    }
  }
  if (ref.paymentIntentId) {
    const { data, error } = await supabaseAdmin.from("orders").select("id").eq("stripe_payment_intent_id", ref.paymentIntentId).maybeSingle();
    if (error) throw new Error(error.message);
    if (data) return data.id;
  }
  if (ref.sessionId) {
    const { data, error } = await supabaseAdmin.from("orders").select("id").eq("stripe_session_id", ref.sessionId).maybeSingle();
    if (error) throw new Error(error.message);
    if (data) return data.id;
  }
  return null;
}

// Only the event's identity is stored, never its payload, so no billing details are kept here.
export const eventLog: EventLog = {
  async begin(event: StripeEvent, ref: OrderRef, orderId: string | null) {
    const existing = await supabaseAdmin.from("stripe_events").select("status,attempts").eq("event_id", event.id).maybeSingle();
    if (existing.error) throw new Error(existing.error.message);
    if (existing.data) {
      if (existing.data.status === "processed") return "done";
      await supabaseAdmin
        .from("stripe_events")
        .update({ attempts: existing.data.attempts + 1, order_id: orderId, status: "received" })
        .eq("event_id", event.id);
      return "retry";
    }
    const { error } = await supabaseAdmin.from("stripe_events").insert({
      event_id: event.id,
      type: event.type,
      livemode: event.livemode,
      object_id: ref.objectId,
      order_id: orderId,
      stripe_created: event.created ? new Date(event.created * 1000).toISOString() : null,
      attempts: 1,
    });
    // A concurrent delivery of the same event inserted first: treat as a retry.
    if (error && error.code !== "23505") throw new Error(error.message);
    return error ? "retry" : "new";
  },
  async finish(eventId, status, error) {
    await supabaseAdmin
      .from("stripe_events")
      .update({ status, last_error: error, processed_at: status === "failed" ? null : new Date().toISOString() })
      .eq("event_id", eventId);
  },
};

export async function noteDispute(orderId: string, disputeId: string): Promise<void> {
  await supabaseAdmin
    .from("orders")
    .update({ needs_review: true, review_note: `A dispute (${disputeId}) was opened with the card issuer. Answer it in Stripe.` })
    .eq("id", orderId);
}
