// Brings one order in line with what Stripe says about it. Every webhook event, every
// replay and every "check again" ends here, so the outcome depends only on Stripe's current
// state and never on the order in which events arrive.
import { canMove, checkAuthorisation, type OrderStatus, type RejectReason } from "./payment-rules";
import type { StripeApi, StripeCharge, StripeIntent } from "./stripe-api";

export type OrderRecord = {
  id: string;
  status: OrderStatus;
  totalCents: number;
  country: string | null;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
};

export interface OrderStore {
  getOrder(id: string): Promise<OrderRecord | null>;
  eligibleCountries(): Promise<string[]>;
  /** Moves the order forward only; returns false when the order is already past that state. */
  move(id: string, to: OrderStatus, reason: string | null): Promise<boolean>;
  notePaymentIntent(id: string, paymentIntentId: string): Promise<void>;
  flagReview(id: string, note: string): Promise<void>;
  /** Reserves the order's titles for capture; false when another order of the account already holds or is capturing one. */
  claimCapture(id: string): Promise<boolean>;
  fulfil(id: string, paymentIntentId: string, billingCountry: string, cardCountry: string | null): Promise<"fulfilled" | "already">;
  recordRefund(orderId: string, refund: { stripeRefundId: string; amountCents: number; status: string; refundRowId: string | null }): Promise<void>;
  /** Applies refunds that Stripe has confirmed. Pending and failed refunds must not be counted. */
  applyRefund(orderId: string, confirmedCents: number): Promise<string>;
  queueConfirmation(orderId: string): Promise<void>;
}

export type ReconcileOutcome =
  | "no_order"
  | "no_session"
  | "pending"
  | "failed"
  | "expired"
  | "cancelled"
  | "rejected"
  | "review"
  | "paid"
  | "partially_refunded"
  | "refunded";

const charge = (i: StripeIntent): StripeCharge | null =>
  i.latest_charge && typeof i.latest_charge === "object" ? i.latest_charge : null;

const REFUND_STATUSES = ["pending", "succeeded", "failed", "canceled"];

export async function reconcileOrder(deps: { stripe: StripeApi; store: OrderStore }, orderId: string): Promise<ReconcileOutcome> {
  const { stripe, store } = deps;
  const order = await store.getOrder(orderId);
  if (!order) return "no_order";
  if (!order.stripeSessionId) return "no_session";

  const session = await stripe.getSession(order.stripeSessionId);
  let intent: StripeIntent | null =
    session.payment_intent && typeof session.payment_intent === "object"
      ? session.payment_intent
      : typeof session.payment_intent === "string"
        ? await stripe.getIntent(session.payment_intent)
        : null;

  if (!intent) {
    if (session.status === "expired" && canMove(order.status, "expired")) {
      await store.move(order.id, "expired", null);
      return "expired";
    }
    return "pending";
  }
  if (order.stripePaymentIntentId !== intent.id) await store.notePaymentIntent(order.id, intent.id);

  const check = async (i: StripeIntent) =>
    checkAuthorisation({
      orderId: order.id,
      totalCents: order.totalCents,
      selectedCountry: order.country,
      eligibleCountries: await store.eligibleCountries(),
      livemode: session.livemode || i.livemode,
      sessionCurrency: session.currency,
      sessionAmountTotal: session.amount_total,
      sessionOrderId: session.client_reference_id,
      intentOrderId: i.metadata["order_id"] ?? null,
      intentAmount: i.amount,
      intentCurrency: i.currency,
      sessionBillingCountry: session.customer_details?.address?.country ?? null,
      chargeBillingCountry: charge(i)?.billing_details?.address?.country ?? null,
      cardCountry: charge(i)?.payment_method_details?.card?.country ?? null,
    });

  if (intent.status === "requires_capture") {
    // The card is authorised but nothing has been taken. Decide before capturing.
    const verdict = await check(intent);
    if (!verdict.ok) {
      await stripe.cancelIntent(intent.id, `cancel-${order.id}`);
      await store.move(order.id, "rejected", verdict.reason satisfies RejectReason);
      return "rejected";
    }
    // Two overlapping orders of one account: only one of them may be captured for a title.
    if (!(await store.claimCapture(order.id))) {
      await stripe.cancelIntent(intent.id, `cancel-${order.id}`);
      await store.move(order.id, "rejected", "already_licensed" satisfies RejectReason);
      return "rejected";
    }
    intent = await stripe.captureIntent(intent.id, order.totalCents, `capture-${order.id}`);
  }

  switch (intent.status) {
    case "succeeded": {
      const verdict = await check(intent);
      if (!verdict.ok || intent.amount_received !== order.totalCents) {
        // Money was taken for something we would not have accepted: never grant access, flag it.
        await store.flagReview(
          order.id,
          `Payment ${intent.id} succeeded but failed the checks (${verdict.ok ? "amount_received_mismatch" : verdict.reason}). No access was granted; refund it in Stripe.`,
        );
        return "review";
      }
      await store.fulfil(order.id, intent.id, verdict.billingCountry, charge(intent)?.payment_method_details?.card?.country ?? null);
      await store.queueConfirmation(order.id);
      // Every refund is recorded with its current state, so a pending one that later succeeds or
      // fails is picked up on the next event or re-check. Only confirmed refunds revoke anything.
      let confirmed = 0;
      for (const r of await stripe.listRefunds(intent.id)) {
        const status = r.status && REFUND_STATUSES.includes(r.status) ? r.status : "pending";
        await store.recordRefund(order.id, {
          stripeRefundId: r.id,
          amountCents: r.amount,
          status,
          refundRowId: r.metadata?.["refund_row"] ?? null,
        });
        if (status === "succeeded") confirmed += r.amount;
      }
      const result = await store.applyRefund(order.id, confirmed);
      return result === "refunded" ? "refunded" : result === "partially_refunded" ? "partially_refunded" : "paid";
    }
    case "canceled":
      if (canMove(order.status, "cancelled")) await store.move(order.id, "cancelled", null);
      return order.status === "rejected" ? "rejected" : "cancelled";
    case "requires_payment_method":
      if (session.status === "expired") {
        if (canMove(order.status, "expired")) await store.move(order.id, "expired", null);
        return "expired";
      }
      if (intent.last_payment_error) {
        const reason = intent.last_payment_error.decline_code ?? intent.last_payment_error.code ?? "declined";
        if (canMove(order.status, "failed")) await store.move(order.id, "failed", reason);
        return "failed";
      }
      return "pending";
    default:
      return "pending";
  }
}
