import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { trackingConfig } from "./config.server";
import {
  buildMetaPurchasePayload,
  buildUtmifyPayload,
  sendMetaEvent,
  sendUtmifyOrder,
  type TrackingItem,
  type TrackingOrder,
  type TrackingPurchase,
} from "./tracking";

type OutboxRow = {
  id: string;
  external_purchase_id: string;
  provider: string;
  event_kind: string;
  attempts: number;
  stable_event_id: string;
};

function nextAttempt(attempts: number): string {
  const delaySeconds = Math.min(60 * 2 ** Math.max(0, attempts - 1), 3600);
  return new Date(Date.now() + delaySeconds * 1000).toISOString();
}

type OutboxPatch = {
  status?: string;
  sent_at?: string | null;
  last_error?: string | null;
  next_attempt_at?: string;
  provider_response?: string | null;
};

async function mark(row: OutboxRow, patch: OutboxPatch): Promise<void> {
  const { error } = await supabaseAdmin.from("tracking_outbox").update(patch).eq("id", row.id);
  if (error) console.error(`[tracking] mark ${row.id} failed: ${error.message}`);
}

export async function drainTrackingOutbox(limit = 10): Promise<{ claimed: number; sent: number; failed: number; blocked: number }> {
  const cfg = trackingConfig();
  const { data: rows, error } = await supabaseAdmin.rpc("claim_tracking_outbox", { _limit: limit });
  if (error) throw new Error(`claim_tracking_outbox: ${error.message}`);
  const claimed = (rows ?? []) as OutboxRow[];
  let sent = 0;
  let failed = 0;
  let blocked = 0;

  for (const row of claimed) {
    try {
      const { data: purchase, error: purchaseError } = await supabaseAdmin
        .from("external_purchases")
        .select("id,order_id,ebook_sku,attribution,client_ip,client_user_agent,source_origin")
        .eq("id", row.external_purchase_id)
        .maybeSingle();
      if (purchaseError) throw new Error(purchaseError.message);
      if (!purchase) throw new Error("external purchase not found");

      const { data: order, error: orderError } = await supabaseAdmin
        .from("orders")
        .select("id,order_number,customer_email,total_cents,currency,paid_at,created_at,checkout_context")
        .eq("id", purchase.order_id)
        .maybeSingle();
      if (orderError) throw new Error(orderError.message);
      if (!order) throw new Error("order not found");

      const { data: items, error: itemsError } = await supabaseAdmin
        .from("order_items")
        .select("sku,title,price_cents")
        .eq("order_id", purchase.order_id);
      if (itemsError) throw new Error(itemsError.message);
      const trackingItems = (items ?? []) as TrackingItem[];
      if (trackingItems.length === 0) throw new Error("order has no items");

      const trackingOrder: TrackingOrder = {
        id: order.id,
        order_number: order.order_number,
        customer_email: order.customer_email,
        total_cents: order.total_cents,
        currency: order.currency,
        paid_at: order.paid_at,
        created_at: order.created_at,
        checkout_context: (order.checkout_context ?? null) as Record<string, unknown> | null,
      };
      const trackingPurchase: TrackingPurchase = {
        id: purchase.id,
        order_id: purchase.order_id,
        ebook_sku: purchase.ebook_sku,
        attribution: purchase.attribution as TrackingPurchase["attribution"],
        client_ip: purchase.client_ip,
        client_user_agent: purchase.client_user_agent,
        source_origin: purchase.source_origin,
      };

      if (row.provider === "meta_capi") {
        if (row.event_kind !== "purchase") {
          await mark(row, { status: "blocked", last_error: "meta only sends Purchase", next_attempt_at: new Date().toISOString() });
          blocked++;
          continue;
        }
        if (!cfg.metaPixelId || !cfg.metaCapiToken || !cfg.hashSecret) {
          throw new Error(`meta config missing: ${cfg.problems.join(",") || "incomplete"}`);
        }
        const payload = await buildMetaPurchasePayload({ order: trackingOrder, purchase: trackingPurchase, items: trackingItems, hashSecret: cfg.hashSecret });
        if (payload.event_id !== row.stable_event_id) payload.event_id = row.stable_event_id;
        const res = await sendMetaEvent(cfg.metaPixelId, cfg.metaCapiToken, payload);
        await mark(row, { status: "sent", sent_at: new Date().toISOString(), last_error: null, provider_response: res.text.slice(0, 500) });
        sent++;
      } else if (row.provider === "utmify") {
        if (!cfg.utmifyToken) throw new Error("utmify token missing");
        const payload = buildUtmifyPayload({ order: trackingOrder, purchase: trackingPurchase, items: trackingItems, gatewayFeeCents: 0 });
        const res = await sendUtmifyOrder(cfg.utmifyToken, payload);
        await mark(row, { status: "sent", sent_at: new Date().toISOString(), last_error: null, provider_response: res.text.slice(0, 500) });
        sent++;
      } else {
        await mark(row, { status: "blocked", last_error: `unknown provider ${row.provider}`, next_attempt_at: new Date().toISOString() });
        blocked++;
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "unknown tracking error";
      const isExpiredMetaWindow = message.includes("7-day");
      if (isExpiredMetaWindow) {
        await mark(row, { status: "blocked", last_error: message, next_attempt_at: new Date().toISOString() });
        blocked++;
      } else {
        await mark(row, { status: "failed", last_error: message.slice(0, 300), next_attempt_at: nextAttempt(row.attempts) });
        failed++;
      }
    }
  }
  return { claimed: claimed.length, sent, failed, blocked };
}
