import { afterEach, expect, test, vi } from "vitest";
import { cleanIp, cleanLandingPage, cleanUserAgent, clientContextFrom } from "@/lib/hub-attribution";
const CENTRAL = "https://central.test/api/public/checkout/start";
const ctxParams = (raw: string) => new URLSearchParams(Object.entries((JSON.parse(raw) as { context: Record<string, string | number> }).context).map(([k, v]) => [k, String(v)]));


const HUB = "https://stripe-heartbeat.lovable.app/api/public/attribution/register";
const ORDER_RE = /^ord_[0-9a-f]{32}$/;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

type HubReply = () => Response;
async function post(opts: { headers?: Record<string, string>; hub?: HubReply[]; stripeOk?: boolean; utm?: boolean } = {}) {
  process.env.CENTRAL_URL = "https://central.test"; process.env.CENTRAL_CHECKOUT_KEY = "central_test_only";
  process.env.HUB_ATTRIBUTION_SECRET = "s".repeat(48);
  delete process.env.HUB_ATTRIBUTION_URL;
  const replies = [...(opts.hub ?? [() => Response.json({ ok: true, status: "created" }, { status: 201 })])];
  const hubCalls: { body: string; ts: string; sig: string }[] = [];
  const fetchMock = vi.fn(async (u: string, init: RequestInit) => {
    if (u === HUB) {
      const h = init.headers as Record<string, string>;
      hubCalls.push({ body: init.body as string, ts: h["X-Hub-Timestamp"], sig: h["X-Hub-Signature"] });
      return (replies.shift() ?? replies[0] ?? (() => Response.json({}, { status: 500 })))();
    }
    return opts.stripeOk === false
      ? Response.json({ error: { message: "x" } }, { status: 400 })
      : Response.json({ checkoutUrl: "https://shop.test/checkout" });
  });
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { Route } = await import("@/routes/api/create-checkout-session");
  type H = (ctx: { request: Request }) => Promise<Response>;
  const POST = (Route as unknown as { options: { server: { handlers: Record<string, H> } } }).options.server.handlers.POST;
  const res = await POST({
    request: new Request("https://www.heartunitedfoundation.org/api/create-checkout-session", {
      method: "POST",
      headers: { "content-type": "application/json", ...(opts.headers ?? {}) },
      body: JSON.stringify({
        campaignId: "support-melissas-fight-against-cancer",
        amount: 20,
        attribution: opts.utm === false ? { utm_source: "qa" } : { utm_campaign: "QA Campaign", utm_source: "qa" },
      }),
    }),
  });
  const stripe = fetchMock.mock.calls.find((c) => c[0] === CENTRAL);
  const form = stripe ? ctxParams((stripe[1] as RequestInit).body as string) : null;
  return { res, json: await res.json(), hubCalls, form };
}

const GOOD = {
  "x-vercel-forwarded-for": "203.0.113.7",
  "x-real-ip": "198.51.100.1",
  "x-forwarded-for": "192.0.2.9, 10.0.0.1",
  "user-agent": "Mozilla/5.0 QA",
  referer: "https://www.heartunitedfoundation.org/campaigns/support-melissas-fight-against-cancer?fbclid=abc#x",
};

test("valid context goes only to the signed hub body, orderId returned", async () => {
  const { res, json, hubCalls, form } = await post({ headers: GOOD });
  expect(res.status).toBe(200);
  expect(json.orderId).toMatch(ORDER_RE);
  const body = JSON.parse(hubCalls[0].body);
  expect(body.client_ip_address).toBe("203.0.113.7"); // Vercel header wins
  expect(body.client_user_agent).toBe("Mozilla/5.0 QA");
  expect(body.landing_page).toBe("https://www.heartunitedfoundation.org/campaigns/support-melissas-fight-against-cancer");
  expect(form).not.toBeNull();
});

test("absent context → exact legacy body", async () => {
  const { res, hubCalls } = await post({});
  expect(res.status).toBe(200);
  expect(Object.keys(JSON.parse(hubCalls[0].body))).toEqual(["order_id", "alias", "amount", "currency", "utm_campaign"]);
});

test("invalid/oversized context omitted, checkout succeeds, Stripe untouched", async () => {
  const { res, hubCalls, form } = await post({
    headers: {
      "x-vercel-forwarded-for": "999.1.1.1",
      "x-real-ip": "not-an-ip",
      "x-forwarded-for": "1".repeat(60),
      "user-agent": "U".repeat(513),
      referer: "https://evil.example/campaigns/x",
    },
  });
  expect(res.status).toBe(200);
  expect(Object.keys(JSON.parse(hubCalls[0].body))).toEqual(["order_id", "alias", "amount", "currency", "utm_campaign"]);
  expect(form!.get("client_ip_address")).toBeNull();
});

test("no UTM with context → private null-campaign registration, no Stripe alias", async () => {
  const { res, hubCalls, form } = await post({ headers: GOOD, utm: false });
  expect(res.status).toBe(200);
  expect(hubCalls.length).toBe(1);
  expect(JSON.parse(hubCalls[0].body)).toMatchObject({ utm_campaign: null, client_ip_address: "203.0.113.7" });
  expect(form?.get("utm_campaign")).toBeNull();
});

test("old hub: exact 400 unknown_field → one retry with same core, fresh HMAC, no context", async () => {
  const { res, hubCalls } = await post({
    headers: GOOD,
    hub: [
      () => Response.json({ ok: false, error: "unknown_field" }, { status: 400 }),
      () => Response.json({ ok: true, status: "created" }, { status: 201 }),
    ],
  });
  expect(res.status).toBe(200);
  expect(hubCalls.length).toBe(2);
  const a = JSON.parse(hubCalls[0].body);
  const b = JSON.parse(hubCalls[1].body);
  expect(Object.keys(b)).toEqual(["order_id", "alias", "amount", "currency", "utm_campaign"]);
  for (const k of ["order_id", "alias", "amount", "currency", "utm_campaign"]) expect(b[k]).toBe(a[k]);
  expect(hubCalls[1].sig).not.toBe(hubCalls[0].sig);
});

test.each([
  ["401 unauthorized", () => Response.json({ ok: false, error: "unauthorized" }, { status: 401 })],
  ["409 conflict", () => Response.json({ ok: false, error: "conflict" }, { status: 409 })],
  ["400 other error", () => Response.json({ ok: false, error: "invalid_body" }, { status: 400 })],
])("no fallback on %s → 503, no Stripe session", async (_l, reply) => {
  const { res, hubCalls, form } = await post({ headers: GOOD, hub: [reply] });
  expect(res.status).toBe(503);
  expect(hubCalls.length).toBe(1);
  expect(form).toBeNull();
});

test("unknown_field on legacy body (no context) is not retried", async () => {
  const { res, hubCalls } = await post({ hub: [() => Response.json({ ok: false, error: "unknown_field" }, { status: 400 })] });
  expect(res.status).toBe(503);
  expect(hubCalls.length).toBe(1);
});

test("context cleaners", () => {
  expect(cleanIp("2001:db8::1")).toBe("2001:db8::1");
  expect(cleanIp("2001:db8::zz")).toBeUndefined();
  expect(cleanUserAgent("a\u0001b")).toBeUndefined();
  expect(cleanLandingPage("https://heartunitedfoundation.org/a")).toBe("https://heartunitedfoundation.org/a");
  for (const bad of ["http://www.heartunitedfoundation.org/a", "https://u:p@www.heartunitedfoundation.org/", "https://www.heartunitedfoundation.org:8443/", "https://www.heartunitedfoundation.org/" + "a".repeat(2100)])
    expect(cleanLandingPage(bad)).toBeUndefined();
  expect(clientContextFrom(new Headers())).toEqual({});
});

// ---- Browser starter: IC only after success ----
const IC = { value: 20, currency: "USD" };
async function starter(reply: () => Promise<Response>) {
  const track = vi.fn();
  const redirect = vi.fn();
  const order: string[] = [];
  const fetchImpl = vi.fn(reply) as unknown as typeof fetch;
  const { createCheckoutStarter } = await import("@/lib/start-checkout");
  const s = createCheckoutStarter({
    fetchImpl,
    track: ((...a: unknown[]) => { order.push("ic"); track(...a); }) as never,
    beforeRedirect: () => { order.push("delay"); },
    redirect: (u) => { order.push("redirect"); redirect(u); },
  });
  const input = { campaignId: "c", amount: 20, attribution: {}, customData: IC, onSuccess: () => order.push("close") };
  return { s, input, track, redirect, fetchImpl, order };
}

test.each([
  ["503", async () => Response.json({ error: "try again" }, { status: 503 })],
  ["502", async () => Response.json({ error: "x" }, { status: 502 })],
  ["network", async () => { throw new TypeError("net"); }],
])("failure %s → 0 InitiateCheckout, no redirect", async (_l, reply) => {
  const { s, input, track, redirect } = await starter(reply);
  const r = await s.start(input);
  expect(r.ok).toBe(false);
  expect(track).not.toHaveBeenCalled();
  expect(redirect).not.toHaveBeenCalled();
});

test("success → 1 IC with ic_<orderId>, drawer closes before delay/redirect", async () => {
  const oid = "ord_" + "a".repeat(32);
  const { s, input, track, order } = await starter(async () => Response.json({ url: "https://checkout.stripe.com/x", orderId: oid }));
  expect((await s.start(input)).ok).toBe(true);
  expect(track).toHaveBeenCalledTimes(1);
  expect(track.mock.calls[0][1]).toMatchObject({ eventId: `ic_${oid}`, customData: IC });
  expect(order).toEqual(["ic", "close", "delay", "redirect"]);
});

test("invalid orderId → IC without caller id (random after success)", async () => {
  const { s, input, track } = await starter(async () => Response.json({ url: "https://checkout.stripe.com/x", orderId: "cs_live_bad" }));
  await s.start(input);
  expect(track).toHaveBeenCalledTimes(1);
  expect(track.mock.calls[0][1].eventId).toBeUndefined();
});

test("double click → 1 Session, 1 IC; bfcache reset re-enables", async () => {
  let release!: (r: Response) => void;
  const { s, input, track, fetchImpl } = await starter(() => new Promise<Response>((r) => (release = r)));
  const p1 = s.start(input);
  const r2 = await s.start(input);
  expect(r2).toEqual({ ok: false, busy: true });
  release(Response.json({ url: "https://checkout.stripe.com/x", orderId: "ord_" + "b".repeat(32) }));
  await p1;
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  expect(track).toHaveBeenCalledTimes(1);
  expect((await s.start(input))).toEqual({ ok: false, busy: true }); // still navigating
  s.reset(); // pageshow persisted
  release = undefined as never;
  const p3 = s.start(input);
  expect(fetchImpl).toHaveBeenCalledTimes(2);
  release(Response.json({ url: "https://shop.test/checkout" }));
  await p3;
});

test("tracking throwing never blocks redirect", async () => {
  const redirect = vi.fn();
  const { createCheckoutStarter } = await import("@/lib/start-checkout");
  const s = createCheckoutStarter({
    fetchImpl: (async () => Response.json({ url: "https://shop.test/checkout" })) as unknown as typeof fetch,
    track: (() => { throw new Error("boom"); }) as never,
    redirect,
  });
  expect((await s.start({ campaignId: "c", amount: 20, attribution: {}, customData: {} })).ok).toBe(true);
  expect(redirect).toHaveBeenCalledTimes(1);
});

test("trackMeta uses the same safe caller eventId on Pixel and CAPI; unsafe ignored", async () => {
  const fbq = vi.fn();
  const fetchMock = vi.fn(async () => Response.json({ ok: true }));
  vi.stubGlobal("document", { cookie: "" });
  vi.stubGlobal("window", { location: { href: "https://www.heartunitedfoundation.org/", search: "" }, fbq });
  vi.stubGlobal("fetch", fetchMock);
  const { trackMeta } = await import("@/lib/meta-pixel");
  const id = "ic_ord_" + "c".repeat(32);
  trackMeta("InitiateCheckout", { eventId: id });
  await Promise.resolve();
  expect(fbq.mock.calls[0][3].eventID).toBe(id);
  expect(JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).eventId).toBe(id);
  trackMeta("InitiateCheckout", { eventId: "bad id<script>" });
  expect(fbq.mock.calls[1][3].eventID).not.toBe("bad id<script>");
});
