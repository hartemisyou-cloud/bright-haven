// Browser checkout starter: starts the central (Shopify) checkout, then fires
// InitiateCheckout exactly once (only after a successful creation), then
// redirects. Tracking never blocks or delays the redirect.
import { trackMeta } from "@/lib/meta-pixel";

const ORDER_ID_RE = /^ord_[0-9a-f]{32}$/;

export type StartCheckoutInput = {
  campaignId: string;
  amount: number;
  attribution: Record<string, unknown>;
  customData: Record<string, unknown>;
  /** Called (fresh per click) after Session success + IC, before delay/redirect. */
  onSuccess?: () => void;
};

export type StartCheckoutDeps = {
  fetchImpl?: typeof fetch;
  track?: typeof trackMeta;
  beforeRedirect?: () => Promise<void> | void;
  redirect: (url: string) => void;
};

export type StartResult = { ok: true } | { ok: false; error?: string } | { ok: false; busy: true };

export function createCheckoutStarter(deps: StartCheckoutDeps) {
  let inFlight = false;
  const fetchImpl = () => deps.fetchImpl ?? fetch;
  const track = () => deps.track ?? trackMeta;

  async function start(input: StartCheckoutInput): Promise<StartResult> {
    // Synchronous guard: a fast double click must create one Session / one IC.
    if (inFlight) return { ok: false, busy: true };
    inFlight = true;
    let url: string;
    let orderId: string | undefined;
    try {
      const res = await fetchImpl()("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: input.campaignId,
          amount: input.amount,
          attribution: input.attribution,
        }),
      });
      const data = (await res.json()) as { url?: string; orderId?: unknown; error?: string };
      if (!res.ok || !data.url) {
        inFlight = false;
        return { ok: false, error: data.error };
      }
      url = data.url;
      if (typeof data.orderId === "string" && ORDER_ID_RE.test(data.orderId)) orderId = data.orderId;
    } catch {
      inFlight = false;
      return { ok: false };
    }

    // Session exists: fire IC once (Pixel + CAPI share the event id).
    try {
      track()("InitiateCheckout", {
        customData: input.customData,
        ...(orderId ? { eventId: `ic_${orderId}` } : {}),
      });
    } catch {
      /* tracking must never block checkout */
    }

    try {
      input.onSuccess?.(); // e.g. close the drawer BEFORE the delay/redirect
    } catch {
      /* ignore */
    }
    try {
      await deps.beforeRedirect?.();
    } catch {
      /* ignore */
    }
    deps.redirect(url);
    return { ok: true };
  }

  /** Back/forward cache restore: allow a new attempt. */
  function reset() {
    inFlight = false;
  }

  return { start, reset };
}
