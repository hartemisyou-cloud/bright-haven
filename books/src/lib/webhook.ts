// Stripe webhook handling, free of I/O imports so it can be tested with fakes.
import { verifyStripeSignature } from "./stripe-signature";

export const HANDLED_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
  "payment_intent.amount_capturable_updated",
  "payment_intent.succeeded",
  "payment_intent.payment_failed",
  "payment_intent.canceled",
  "charge.refunded",
  "charge.refund.updated",
  "refund.created",
  "refund.updated",
  "refund.failed",
  "charge.dispute.created",
  "charge.dispute.closed",
] as const;

export type StripeEvent = {
  id: string;
  type: string;
  created: number;
  livemode: boolean;
  data: { object: Record<string, unknown> };
};

export type OrderRef = { orderId: string | null; sessionId: string | null; paymentIntentId: string | null; objectId: string | null };

const str = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);

export function orderRef(event: StripeEvent): OrderRef {
  const o = event.data.object;
  const metadata = o["metadata"] && typeof o["metadata"] === "object" ? (o["metadata"] as Record<string, unknown>) : {};
  const objectId = str(o["id"]);
  if (event.type.startsWith("checkout.session.")) {
    return { orderId: str(o["client_reference_id"]) ?? str(metadata["order_id"]), sessionId: objectId, paymentIntentId: str(o["payment_intent"]), objectId };
  }
  if (event.type.startsWith("payment_intent.")) {
    return { orderId: str(metadata["order_id"]), sessionId: null, paymentIntentId: objectId, objectId };
  }
  return { orderId: str(metadata["order_id"]), sessionId: null, paymentIntentId: str(o["payment_intent"]), objectId };
}

export interface EventLog {
  /** Registers the event. "done" means it was already processed successfully (a replay). */
  begin(event: StripeEvent, ref: OrderRef, orderId: string | null): Promise<"new" | "retry" | "done">;
  finish(eventId: string, status: "processed" | "failed" | "ignored", error: string | null): Promise<void>;
}

export type WebhookDeps = {
  webhookSecret: string | null;
  log: EventLog;
  resolveOrderId(ref: OrderRef): Promise<string | null>;
  reconcile(orderId: string): Promise<string>;
  noteDispute(orderId: string, disputeId: string): Promise<void>;
  nowSeconds?: number;
};

export type WebhookResponse = { status: number; body: string };

export async function handleStripeWebhook(rawBody: string, signature: string | null, deps: WebhookDeps): Promise<WebhookResponse> {
  if (!deps.webhookSecret) return { status: 503, body: "Webhook is not configured" };
  const verified = await verifyStripeSignature(rawBody, signature, deps.webhookSecret, deps.nowSeconds);
  if (!verified.ok) return { status: 400, body: `Invalid signature (${verified.reason})` };

  let event: StripeEvent;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    const e = parsed as Partial<StripeEvent>;
    if (!e || typeof e.id !== "string" || typeof e.type !== "string" || typeof e.livemode !== "boolean" || !e.data || typeof e.data.object !== "object" || e.data.object === null) {
      return { status: 400, body: "Malformed event" };
    }
    event = { id: e.id, type: e.type, created: typeof e.created === "number" ? e.created : 0, livemode: e.livemode, data: { object: e.data.object } };
  } catch {
    return { status: 400, body: "Malformed event" };
  }

  const ref = orderRef(event);
  // Live and test are kept apart: this shop only runs in test mode, so a live event is
  // recorded and never acted on.
  if (event.livemode) {
    await deps.log.begin(event, ref, null);
    await deps.log.finish(event.id, "ignored", "Live-mode event refused");
    return { status: 200, body: "ignored: live mode" };
  }
  if (!(HANDLED_EVENTS as readonly string[]).includes(event.type)) {
    await deps.log.begin(event, ref, null);
    await deps.log.finish(event.id, "ignored", null);
    return { status: 200, body: "ignored: event type" };
  }

  let orderId: string | null = null;
  try {
    orderId = await deps.resolveOrderId(ref);
  } catch (e) {
    return { status: 500, body: `Could not look up the order: ${e instanceof Error ? e.message : "unknown"}` };
  }
  const state = await deps.log.begin(event, ref, orderId);
  if (state === "done") return { status: 200, body: "already processed" };
  if (!orderId) {
    await deps.log.finish(event.id, "ignored", "No matching order");
    return { status: 200, body: "ignored: no matching order" };
  }
  try {
    if ((event.type === "charge.dispute.created" || event.type === "charge.dispute.closed") && ref.objectId) await deps.noteDispute(orderId, ref.objectId);
    const outcome = await deps.reconcile(orderId);
    await deps.log.finish(event.id, "processed", null);
    return { status: 200, body: `ok: ${outcome}` };
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown error";
    await deps.log.finish(event.id, "failed", message.slice(0, 500));
    // A 500 makes Stripe deliver the event again later; it can also be reprocessed from /admin.
    return { status: 500, body: "processing failed" };
  }
}
