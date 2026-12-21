import { describe, expect, it } from "vitest";

import { classifyStripeKey } from "@/lib/config.server";
import { reconcileOrder, type OrderRecord, type OrderStore } from "@/lib/fulfilment";
import { canMove, type OrderStatus } from "@/lib/payment-rules";
import { checkoutSessionParams, formEncode, type StripeApi, type StripeIntent, type StripeRefund, type StripeSession } from "@/lib/stripe-api";
import { signStripePayload, verifyStripeSignature } from "@/lib/stripe-signature";
import { handleStripeWebhook, type EventLog, type StripeEvent, type WebhookDeps } from "@/lib/webhook";

const ORDER = "11111111-1111-4111-8111-111111111111";
const BOOKS = ["RF-001", "RF-003", "RF-004", "RF-005"];
// The order holds one single book (RF-001, $20) and one kit ($250) licensing the other three.
const KIT = ["RF-003", "RF-004", "RF-005"];

// An isolated, in-memory world: a fake Stripe and a store that mirrors the database routines.
function world(setup: { intent?: Partial<StripeIntent>; session?: Partial<StripeSession>; billing?: string | null; card?: string | null; eligible?: string[]; country?: string } = {}) {
  const order: OrderRecord = { id: ORDER, status: "pending", totalCents: 27000, country: setup.country ?? "US", stripeSessionId: "cs_test_1", stripePaymentIntentId: null };
  const s = { licences: [] as string[], review: null as string | null, emails: 0, captures: 0, cancels: 0, refundedCents: 0, refunds: [] as { id: string; items: boolean; status: string; cents: number }[], overlap: false, eligible: setup.eligible ?? ["US", "GB"] };
  const intent: StripeIntent = {
    id: "pi_1",
    status: "requires_capture",
    amount: 27000,
    amount_received: 0,
    currency: "usd",
    capture_method: "manual",
    livemode: false,
    metadata: { order_id: ORDER },
    latest_charge: {
      id: "ch_1",
      amount_refunded: 0,
      billing_details: { address: { country: setup.billing === undefined ? "US" : setup.billing } },
      payment_method_details: { card: { country: setup.card === undefined ? "US" : setup.card } },
    },
    ...setup.intent,
  };
  const session: StripeSession = {
    id: "cs_test_1",
    status: "complete",
    payment_status: "unpaid",
    livemode: false,
    currency: "usd",
    amount_total: 27000,
    client_reference_id: ORDER,
    metadata: { order_id: ORDER },
    url: null,
    expires_at: 0,
    payment_intent: intent,
    customer_details: { address: { country: setup.billing === undefined ? "US" : setup.billing } },
    ...setup.session,
  };
  const stripeRefunds: StripeRefund[] = [];
  const stripe: StripeApi = {
    createCheckoutSession: async () => session,
    getSession: async () => session,
    getIntent: async () => intent,
    captureIntent: async () => {
      s.captures++;
      intent.status = "succeeded";
      intent.amount_received = intent.amount;
      return intent;
    },
    cancelIntent: async () => {
      s.cancels++;
      intent.status = "canceled";
      return intent;
    },
    listRefunds: async () => stripeRefunds,
    createRefund: async () => {
      throw new Error("not used");
    },
    ping: async () => undefined,
    createCampaignCheckoutSession: async () => session,
    getAccount: async () => ({}),
    expireSession: async () => session,
  };
  const paid = (st: OrderStatus) => st === "paid" || st === "partially_refunded" || st === "refunded";
  const store: OrderStore = {
    getOrder: async () => ({ ...order }),
    eligibleCountries: async () => s.eligible,
    move: async (_id, to) => {
      if (!canMove(order.status, to)) return false;
      order.status = to;
      return true;
    },
    notePaymentIntent: async (_id, pi) => {
      order.stripePaymentIntentId = pi;
    },
    flagReview: async (_id, note) => {
      s.review = note;
    },
    fulfil: async () => {
      if (paid(order.status)) return "already";
      order.status = "paid";
      s.licences = [...BOOKS];
      return "fulfilled";
    },
    claimCapture: async () => !s.overlap,
    recordRefund: async (_o, r) => {
      const known = s.refunds.find((x) => x.id === r.stripeRefundId);
      if (known) {
        known.status = r.status;
        known.cents = r.amountCents;
      } else s.refunds.push({ id: r.stripeRefundId, items: r.refundRowId !== null, status: r.status, cents: r.amountCents });
    },
    // Mirrors apply_order_refund: only refunds recorded as succeeded count, and only refunds
    // started for chosen titles (here: the kit) revoke anything on a partial refund.
    applyRefund: async (_o, cents) => {
      if (!paid(order.status)) return "not_paid";
      const confirmed = s.refunds.filter((x) => x.status === "succeeded");
      const total = confirmed.reduce((sum, x) => sum + x.cents, 0);
      s.refundedCents = Math.max(s.refundedCents, Math.min(cents, total, order.totalCents));
      if (s.refundedCents <= 0) return "none";
      if (s.refundedCents >= order.totalCents) {
        order.status = "refunded";
        s.licences = [];
        return "refunded";
      }
      if (confirmed.some((x) => x.items)) s.licences = s.licences.filter((sku) => !KIT.includes(sku));
      order.status = "partially_refunded";
      return "partially_refunded";
    },
    queueConfirmation: async () => {
      s.emails = 1; // dedupe key: one confirmation per order
    },
  };
  const refund = (cents: number, id = "re_1", status = "succeeded", forKit = false) => {
    const ch = intent.latest_charge;
    // Stripe counts a pending refund in amount_refunded, which is why that figure is never trusted.
    if (ch && typeof ch === "object" && status !== "failed") ch.amount_refunded += cents;
    stripeRefunds.push({ id, amount: cents, status, payment_intent: intent.id, metadata: forKit ? { refund_row: "22222222-2222-4222-8222-222222222222" } : {} });
  };
  const settle = (id: string, status: string) => {
    const r = stripeRefunds.find((x) => x.id === id);
    if (r) r.status = status;
  };
  return { order, s, intent, session, refund, settle, run: () => reconcileOrder({ stripe, store }, ORDER) };
}

describe("capturing an authorised payment", () => {
  it("captures, grants every licence and queues one confirmation when everything matches", async () => {
    const w = world();
    expect(await w.run()).toBe("paid");
    expect(w.s.captures).toBe(1);
    expect(w.s.licences).toEqual(BOOKS);
    expect(w.s.emails).toBe(1);
  });

  it("is safe to replay: no second capture and no change", async () => {
    const w = world();
    await w.run();
    expect(await w.run()).toBe("paid");
    expect(await w.run()).toBe("paid");
    expect(w.s.captures).toBe(1);
    expect(w.s.licences).toEqual(BOOKS);
  });

  const rejected: [string, Parameters<typeof world>[0]][] = [
    ["a Brazilian billing address", { billing: "BR", eligible: ["US", "BR"], country: "BR" }],
    ["a card issued in Brazil", { card: "BR" }],
    ["a billing country outside the list", { billing: "FR", country: "FR" }],
    ["an empty list of eligible countries", { eligible: [] }],
    ["a billing country different from the one chosen", { billing: "GB", country: "US" }],
    ["no billing country", { billing: null }],
    ["an amount that differs from the order", { intent: { amount: 100 } }],
    ["a session total that differs from the order", { session: { amount_total: 100 } }],
    ["a currency other than US dollars", { intent: { currency: "eur" } }],
    ["a payment linked to another order", { intent: { metadata: { order_id: "other" } } }],
    ["a session linked to another order", { session: { client_reference_id: "other" } }],
    ["a live-mode payment", { session: { livemode: true } }],
  ];
  it.each(rejected)("cancels the authorisation instead of capturing for %s", async (_label, setup) => {
    const w = world(setup);
    expect(await w.run()).toBe("rejected");
    expect(w.s.captures).toBe(0);
    expect(w.s.cancels).toBe(1);
    expect(w.s.licences).toEqual([]);
    expect(w.order.status).toBe("rejected");
  });

  it("grants nothing and flags the order when money was taken for an ineligible payment", async () => {
    const w = world({ billing: "BR", intent: { status: "succeeded", amount_received: 27000 } });
    expect(await w.run()).toBe("review");
    expect(w.s.licences).toEqual([]);
    expect(w.s.review).toContain("billing_country_blocked");
  });

  it("grants nothing when the amount received is not the full amount", async () => {
    const w = world({ intent: { status: "succeeded", amount_received: 100 } });
    expect(await w.run()).toBe("review");
    expect(w.s.licences).toEqual([]);
  });
});

describe("other payment states", () => {
  it("leaves a payment in progress as pending", async () => {
    const w = world({ intent: { status: "processing" } });
    expect(await w.run()).toBe("pending");
    expect(w.order.status).toBe("pending");
  });

  it("marks a declined payment as failed and still accepts a later success", async () => {
    const w = world({ intent: { status: "requires_payment_method", last_payment_error: { decline_code: "insufficient_funds" } }, session: { status: "open" } });
    expect(await w.run()).toBe("failed");
    w.intent.status = "requires_capture";
    expect(await w.run()).toBe("paid");
  });

  it("marks an unpaid expired checkout as expired", async () => {
    const w = world({ session: { status: "expired", payment_intent: null } });
    expect(await w.run()).toBe("expired");
    expect(w.order.status).toBe("expired");
  });

  it("marks a cancelled payment as cancelled without granting anything", async () => {
    const w = world({ intent: { status: "canceled" } });
    expect(await w.run()).toBe("cancelled");
    expect(w.s.licences).toEqual([]);
  });
});

describe("refunds", () => {
  it("revokes every licence on a full refund and never goes back to paid", async () => {
    const w = world();
    await w.run();
    w.refund(27000);
    expect(await w.run()).toBe("refunded");
    expect(w.s.licences).toEqual([]);
    expect(await w.run()).toBe("refunded");
    expect(w.order.status).toBe("refunded");
  });

  it("keeps the licences on a partial refund made outside the admin panel", async () => {
    const w = world();
    await w.run();
    w.refund(5000);
    expect(await w.run()).toBe("partially_refunded");
    expect(w.s.licences).toEqual(BOOKS);
    expect(w.s.refunds).toEqual([{ id: "re_1", items: false, status: "succeeded", cents: 5000 }]);
  });

  it("revokes nothing while a refund is pending, even for the full amount", async () => {
    const w = world();
    await w.run();
    w.refund(27000, "re_1", "pending");
    expect(await w.run()).toBe("paid");
    expect(w.order.status).toBe("paid");
    expect(w.s.licences).toEqual(BOOKS);
    expect(w.s.refundedCents).toBe(0);
  });

  it("revokes nothing when a refund fails", async () => {
    const w = world();
    await w.run();
    w.refund(27000, "re_1", "pending");
    await w.run();
    w.settle("re_1", "failed");
    expect(await w.run()).toBe("paid");
    expect(w.s.licences).toEqual(BOOKS);
    expect(w.s.refunds[0]?.status).toBe("failed");
  });

  it("applies a pending refund once Stripe confirms it", async () => {
    const w = world();
    await w.run();
    w.refund(27000, "re_1", "pending");
    await w.run();
    w.settle("re_1", "succeeded");
    expect(await w.run()).toBe("refunded");
    expect(w.s.licences).toEqual([]);
  });

  it("removes only the kit's titles when the kit is refunded", async () => {
    const w = world();
    await w.run();
    w.refund(25000, "re_1", "succeeded", true);
    expect(await w.run()).toBe("partially_refunded");
    expect(w.s.licences).toEqual(["RF-001"]);
  });

  it("does not reopen a refunded licence when the payment is replayed", async () => {
    const w = world();
    await w.run();
    w.refund(25000, "re_1", "succeeded", true);
    await w.run();
    expect(await w.run()).toBe("partially_refunded");
    expect(w.s.licences).toEqual(["RF-001"]);
    expect(w.s.captures).toBe(1);
    expect(w.s.emails).toBe(1);
  });

  it("counts only the confirmed part when one refund succeeded and another is still pending", async () => {
    const w = world();
    await w.run();
    w.refund(25000, "re_1", "succeeded", true);
    w.refund(2000, "re_2", "pending");
    expect(await w.run()).toBe("partially_refunded");
    expect(w.s.refundedCents).toBe(25000);
    expect(w.s.licences).toEqual(["RF-001"]);
  });
});

describe("overlapping orders", () => {
  it("releases the card instead of capturing when another order already covers a title", async () => {
    const w = world();
    w.s.overlap = true;
    expect(await w.run()).toBe("rejected");
    expect(w.s.captures).toBe(0);
    expect(w.s.cancels).toBe(1);
    expect(w.s.licences).toEqual([]);
    expect(w.order.status).toBe("rejected");
  });
});

describe("order status ordering", () => {
  it("only moves forward", () => {
    expect(canMove("pending", "paid")).toBe(true);
    expect(canMove("failed", "paid")).toBe(true);
    expect(canMove("expired", "paid")).toBe(true);
    expect(canMove("paid", "pending")).toBe(false);
    expect(canMove("paid", "failed")).toBe(false);
    expect(canMove("refunded", "paid")).toBe(false);
    expect(canMove("refunded", "partially_refunded")).toBe(false);
    expect(canMove("rejected", "cancelled")).toBe(false);
  });
});

describe("Stripe keys", () => {
  it("accepts test keys only and refuses live keys", () => {
    expect(classifyStripeKey(undefined)).toBe("stripe_key_missing");
    expect(classifyStripeKey("sk_live_abcdefghijklmnop")).toBe("stripe_live_key_forbidden");
    expect(classifyStripeKey("rk_live_abcdefghijklmnop")).toBe("stripe_live_key_forbidden");
    expect(classifyStripeKey("pk_test_abcdefghijklmnop")).toBe("stripe_key_invalid");
    expect(classifyStripeKey("sk_test_abcdefghijklmnop")).toBeNull();
  });
});

describe("checkout session request", () => {
  const params = checkoutSessionParams({
    orderId: ORDER,
    orderNumber: "RFO-ABCDEFGHIJ",
    customerEmail: "buyer@example.invalid",
    lines: [{ title: "The Indigo Ledger", priceCents: 2000 }],
    successUrl: "https://shop.example/orders/RFO-ABCDEFGHIJ",
    cancelUrl: "https://shop.example/checkout",
    expiresAt: 1,
  });
  const body = decodeURIComponent(formEncode(params).join("&"));

  it("asks for a one-off US-dollar payment with a manual capture and the Checkout Studio fixed settings", () => {
    expect(body).toContain("mode=payment");
    expect(body).toContain("ui_mode=hosted_page");
    expect(body).toContain("currency=usd");
    expect(body).toContain("billing_address_collection=auto");
    expect(body).toContain("phone_number_collection[enabled]=false");
    expect(body).toContain("automatic_tax[enabled]=false");
    expect(body).toContain("allow_promotion_codes=false");
    expect(body).toContain("submit_type=auto");
    expect(body).toContain("name_collection[individual][enabled]=true");
    expect(body).toContain("name_collection[individual][optional]=true");
    expect(body).toContain("origin_context=web");
    expect(body).toContain("adaptive_pricing[enabled]=false");
    expect(body).toContain("payment_intent_data[capture_method]=manual");
    expect(body).toContain("payment_method_types[0]=card");
    expect(body).toContain("payment_method_types[1]=link");
    expect(body).toContain(`client_reference_id=${ORDER}`);
    expect(body).toContain(`payment_intent_data[metadata][order_id]=${ORDER}`);
    expect(body).toContain("line_items[0][price_data][unit_amount]=2000");
    expect(body).toContain("line_items[0][quantity]=1");
  });

  it("never asks for shipping, a subscription or automatic currency conversion", () => {
    expect(body).not.toContain("shipping");
    expect(body).not.toContain("subscription");
    expect(body).not.toContain("recurring");
  });
});

describe("webhook", () => {
  const SECRET = "whsec_test_secret";
  const NOW = 1_800_000_000;
  const event = (over: Partial<StripeEvent> = {}): StripeEvent => ({
    id: "evt_1",
    type: "checkout.session.completed",
    created: NOW,
    livemode: false,
    data: { object: { id: "cs_test_1", client_reference_id: ORDER, payment_intent: "pi_1" } },
    ...over,
  });
  function deps(over: Partial<WebhookDeps> = {}) {
    const rows = new Map<string, string>();
    const calls: string[] = [];
    const log: EventLog = {
      begin: async (e) => {
        const current = rows.get(e.id);
        if (current === "processed") return "done";
        rows.set(e.id, "received");
        return current ? "retry" : "new";
      },
      finish: async (id, status) => {
        rows.set(id, status);
      },
    };
    const d: WebhookDeps = {
      webhookSecret: SECRET,
      log,
      resolveOrderId: async (ref) => ref.orderId,
      reconcile: async (id) => {
        calls.push(id);
        return "paid";
      },
      noteDispute: async () => undefined,
      nowSeconds: NOW,
      ...over,
    };
    return { d, rows, calls };
  }
  const send = async (e: StripeEvent, d: WebhookDeps, sign: { secret?: string; at?: number } = {}) => {
    const raw = JSON.stringify(e);
    return handleStripeWebhook(raw, await signStripePayload(raw, sign.secret ?? SECRET, sign.at ?? NOW), d);
  };

  it("verifies the signature over the raw body", async () => {
    const raw = JSON.stringify(event());
    const header = await signStripePayload(raw, SECRET, NOW);
    expect(await verifyStripeSignature(raw, header, SECRET, NOW)).toEqual({ ok: true });
    expect(await verifyStripeSignature(`${raw} `, header, SECRET, NOW)).toEqual({ ok: false, reason: "mismatch" });
    expect(await verifyStripeSignature(raw, header, "whsec_other", NOW)).toEqual({ ok: false, reason: "mismatch" });
    expect(await verifyStripeSignature(raw, header, SECRET, NOW + 3600)).toEqual({ ok: false, reason: "stale" });
    expect(await verifyStripeSignature(raw, null, SECRET, NOW)).toEqual({ ok: false, reason: "missing" });
  });

  it("refuses unsigned, wrongly signed and unconfigured requests without touching any order", async () => {
    const { d, calls } = deps();
    expect((await handleStripeWebhook(JSON.stringify(event()), null, d)).status).toBe(400);
    expect((await send(event(), d, { secret: "whsec_wrong" })).status).toBe(400);
    expect((await send(event(), { ...d, webhookSecret: null })).status).toBe(503);
    expect(calls).toEqual([]);
  });

  it("processes a signed event once and treats a replay as already done", async () => {
    const { d, calls, rows } = deps();
    expect((await send(event(), d)).body).toBe("ok: paid");
    expect((await send(event(), d)).body).toBe("already processed");
    expect(calls).toEqual([ORDER]);
    expect(rows.get("evt_1")).toBe("processed");
  });

  it("records live-mode events and never acts on them", async () => {
    const { d, calls, rows } = deps();
    const res = await send(event({ livemode: true }), d);
    expect(res.status).toBe(200);
    expect(calls).toEqual([]);
    expect(rows.get("evt_1")).toBe("ignored");
  });

  it("ignores event types it does not handle and events for unknown orders", async () => {
    const { d, calls } = deps({ resolveOrderId: async () => null });
    expect((await send(event({ type: "customer.created" }), d)).body).toContain("ignored");
    expect((await send(event({ id: "evt_2" }), d)).body).toContain("no matching order");
    expect(calls).toEqual([]);
  });

  it("answers 500 when processing fails so the event is delivered again, then succeeds on retry", async () => {
    let fail = true;
    const { d, rows } = deps({
      reconcile: async () => {
        if (fail) throw new Error("stripe unavailable");
        return "paid";
      },
    });
    expect((await send(event(), d)).status).toBe(500);
    expect(rows.get("evt_1")).toBe("failed");
    fail = false;
    expect((await send(event(), d)).body).toBe("ok: paid");
    expect(rows.get("evt_1")).toBe("processed");
  });

  it("gives the same result whatever order events arrive in", async () => {
    const w = world();
    const { d } = deps({ reconcile: async () => w.run() });
    const succeeded = event({ id: "evt_b", type: "payment_intent.succeeded", data: { object: { id: "pi_1", metadata: { order_id: ORDER } } } });
    expect((await send(succeeded, d)).body).toBe("ok: paid");
    expect((await send(event({ id: "evt_a" }), d)).body).toBe("ok: paid");
    expect((await send(event({ id: "evt_c", type: "checkout.session.expired" }), d)).body).toBe("ok: paid");
    expect(w.s.captures).toBe(1);
    expect(w.order.status).toBe("paid");
  });
});
