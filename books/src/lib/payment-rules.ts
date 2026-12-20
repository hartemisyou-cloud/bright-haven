// Pure payment rules: order status ordering and the checks made before a card is captured.
import { BLOCKED_COUNTRIES } from "./site";

export type OrderStatus =
  | "pending"
  | "failed"
  | "expired"
  | "cancelled"
  | "rejected"
  | "paid"
  | "partially_refunded"
  | "refunded";

const RANK: Record<OrderStatus, number> = {
  pending: 0,
  failed: 1,
  expired: 2,
  cancelled: 2,
  rejected: 2,
  paid: 3,
  partially_refunded: 4,
  refunded: 5,
};

/** An order only ever moves forward, so late or replayed events cannot undo a later state. */
export function canMove(from: OrderStatus, to: OrderStatus): boolean {
  return RANK[to] > RANK[from];
}

export function statusesBefore(to: OrderStatus): OrderStatus[] {
  return (Object.keys(RANK) as OrderStatus[]).filter((s) => canMove(s, to));
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  failed: "Payment declined",
  expired: "Checkout expired",
  cancelled: "Cancelled",
  rejected: "Not accepted",
  paid: "Paid",
  partially_refunded: "Partly refunded",
  refunded: "Refunded",
};

export type RejectReason =
  | "livemode"
  | "currency_mismatch"
  | "amount_mismatch"
  | "order_link_mismatch"
  | "billing_country_missing"
  | "billing_country_blocked"
  | "billing_country_not_eligible"
  | "country_mismatch"
  | "card_country_blocked"
  | "already_licensed";

export const REJECT_TEXT: Record<RejectReason, string> = {
  livemode: "The payment was made in live mode, which this shop does not accept.",
  currency_mismatch: "The payment was not in US dollars.",
  amount_mismatch: "The amount authorised did not match the order.",
  order_link_mismatch: "The payment could not be matched to this order.",
  billing_country_missing: "The payment did not include a billing country.",
  billing_country_blocked: "We do not sell to billing addresses in Brazil.",
  billing_country_not_eligible: "The billing country is not on our list of eligible countries.",
  country_mismatch: "The billing country was different from the country chosen at checkout.",
  card_country_blocked: "We do not accept cards issued in Brazil.",
  already_licensed: "A title in this order is already in your library or is being paid for in another order, so the card was not charged.",
};

export type AuthorisationFacts = {
  orderId: string;
  totalCents: number;
  selectedCountry: string | null;
  eligibleCountries: string[];
  livemode: boolean;
  sessionCurrency: string | null;
  sessionAmountTotal: number | null;
  sessionOrderId: string | null;
  intentOrderId: string | null;
  intentAmount: number;
  intentCurrency: string;
  sessionBillingCountry: string | null;
  chargeBillingCountry: string | null;
  cardCountry: string | null;
};

const blocked = (c: string) => (BLOCKED_COUNTRIES as readonly string[]).includes(c);

/** Everything that must hold before an authorised payment is captured. */
export function checkAuthorisation(f: AuthorisationFacts): { ok: true; billingCountry: string } | { ok: false; reason: RejectReason } {
  const no = (reason: RejectReason) => ({ ok: false as const, reason });
  if (f.livemode) return no("livemode");
  if (f.sessionCurrency !== "usd" || f.intentCurrency !== "usd") return no("currency_mismatch");
  if (f.sessionAmountTotal !== f.totalCents || f.intentAmount !== f.totalCents) return no("amount_mismatch");
  if (f.sessionOrderId !== f.orderId || f.intentOrderId !== f.orderId) return no("order_link_mismatch");
  const billing = (f.sessionBillingCountry ?? f.chargeBillingCountry ?? "").toUpperCase();
  if (!billing) return no("billing_country_missing");
  const chargeBilling = (f.chargeBillingCountry ?? "").toUpperCase();
  if (blocked(billing) || (chargeBilling && blocked(chargeBilling))) return no("billing_country_blocked");
  const card = (f.cardCountry ?? "").toUpperCase();
  if (card && blocked(card)) return no("card_country_blocked");
  if (!f.eligibleCountries.includes(billing)) return no("billing_country_not_eligible");
  if (chargeBilling && chargeBilling !== billing) return no("country_mismatch");
  if ((f.selectedCountry ?? "").toUpperCase() !== billing) return no("country_mismatch");
  return { ok: true, billingCountry: billing };
}
