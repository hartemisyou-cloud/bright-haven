import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createHmac } from "node:crypto";
import { Route as Checkout } from "@/routes/api/create-checkout-session";
import { resolveRegisterUrl } from "@/lib/hub-attribution";
const CENTRAL = "https://central.test/api/public/checkout/start";
const ctxParams = (raw: string) => new URLSearchParams(Object.entries((JSON.parse(raw) as { context: Record<string, string | number> }).context).map(([k, v]) => [k, String(v)]));


type H = (ctx: { request: Request }) => Promise<Response>;
const POST = (Checkout as unknown as { options: { server: { handlers: Record<string, H> } } }).options.server.handlers.POST;
const LILAH = "help-lilah-fight-rare-brain-cancer";
const SECRET = "s".repeat(48);
const HUB = "https://stripe-heartbeat.lovable.app/api/public/attribution/register";
const ORIG = "Support Melissa|120255369522820110";
const STRIPE_OK = () => Response.json({ checkoutUrl: "https://shop.test/checkout" });
const CREATED = () => Response.json({ ok: true, status: "created" }, { status: 201 });

let fetchMock: ReturnType<typeof vi.fn>;
let errSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  process.env.CENTRAL_URL = "https://central.test"; process.env.CENTRAL_CHECKOUT_KEY = "central_test_only";
  process.env.HUB_ATTRIBUTION_SECRET = SECRET;
  delete process.env.HUB_ATTRIBUTION_URL;
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const post = (attribution?: Record<string, unknown>, amount = 20) =>
  POST({
    request: new Request("https://www.heartunitedfoundation.org/api/create-checkout-session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ campaignId: LILAH, amount, attribution }),
    }),
  });
const stripeForm = (i: number) => ctxParams((fetchMock.mock.calls[i][1] as RequestInit).body as string);
const hubCalls = () => fetchMock.mock.calls.filter((c) => c[0] === HUB);
const stripeCalls = () => fetchMock.mock.calls.filter((c) => c[0] === CENTRAL);
const noLeak = () => {
  const logs = JSON.stringify(errSpy.mock.calls);
  expect(logs).not.toContain("Support Melissa");
  expect(logs).not.toContain(SECRET);
};

describe("hub attribution bridge", () => {
  test("registers before Stripe with exact body + HMAC; Session=PI alias; original absent", async () => {
    fetchMock.mockResolvedValueOnce(CREATED()).mockResolvedValueOnce(STRIPE_OK());
    const r = await post({ utm_campaign: ORIG, utm_source: "fb", utm_medium: "paid", fbclid: "F1", fbp: "fb.1.1.2", fbc: "fb.1.1.F1" }, 30);
    expect(r.status).toBe(200);
    expect(fetchMock.mock.calls[0][0]).toBe(HUB);
    expect(String(fetchMock.mock.calls[1][0])).toBe(CENTRAL);
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    const h = init.headers as Record<string, string>;
    const raw = init.body as string;
    expect(h["Content-Type"]).toBe("application/json");
    expect(h["X-Hub-Timestamp"]).toMatch(/^\d{10}$/);
    const expected = createHmac("sha256", SECRET).update(`${h["X-Hub-Timestamp"]}.${raw}`).digest("hex");
    expect(h["X-Hub-Signature"]).toBe(`v1=${expected}`);
    const body = JSON.parse(raw);
    expect(Object.keys(body).sort()).toEqual(["alias", "amount", "currency", "order_id", "utm_campaign"]);
    expect(body).toMatchObject({ amount: 3000, currency: "usd", utm_campaign: ORIG });
    expect(body.alias).toMatch(/^vets-for-vets_[0-9a-f]{32}$/);
    const f = stripeForm(1);
    expect(f.get("utm_campaign")).toBe(body.alias);
    expect(f.get("utm_campaign")).toBe(body.alias);
    expect(f.toString()).not.toContain("Support");
    expect(f.toString()).not.toContain("120255369522820110");
    expect(f.get("utm_source")).toBe("fb");
    expect(f.get("fbc")).toBe("fb.1.1.F1");
  });

  test("already_registered (200) is accepted", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, status: "already_registered" })).mockResolvedValueOnce(STRIPE_OK());
    expect((await post({ utm_campaign: ORIG })).status).toBe(200);
  });

  test("transient failures retry with identical body/order/alias and fresh signature", async () => {
    vi.spyOn(Date, "now").mockReturnValueOnce(1_700_000_000_000).mockReturnValueOnce(1_700_000_005_000).mockReturnValue(1_700_000_010_000);
    fetchMock
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(CREATED())
      .mockResolvedValueOnce(STRIPE_OK());
    expect((await post({ utm_campaign: ORIG })).status).toBe(200);
    const hc = hubCalls();
    expect(hc).toHaveLength(3);
    const bodies = hc.map((c) => (c[1] as RequestInit).body);
    expect(new Set(bodies).size).toBe(1);
    const sigs = hc.map((c) => ((c[1] as RequestInit).headers as Record<string, string>)["X-Hub-Signature"]);
    expect(new Set(sigs).size).toBe(3);
    noLeak();
  });

  test("persistent failure → 503 recoverable, no Stripe, no leak", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 500 }));
    const r = await post({ utm_campaign: ORIG });
    expect(r.status).toBe(503);
    const j = await r.json();
    expect(j.error).toMatch(/try again/i);
    expect(JSON.stringify(j)).not.toContain("Support");
    expect(hubCalls()).toHaveLength(3);
    expect(stripeCalls()).toHaveLength(0);
    noLeak();
  });

  test("timeouts (abort) → no Stripe", async () => {
    fetchMock.mockImplementation((_u, init: RequestInit) => new Promise((_, rej) => init.signal?.addEventListener("abort", () => rej(new Error("abort")))));
    expect((await post({ utm_campaign: ORIG })).status).toBe(503);
    expect(hubCalls()).toHaveLength(3);
    expect(stripeCalls()).toHaveLength(0);
  }, 15000);

  test("4xx rejection is not retried; no Stripe", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 401 }));
    expect((await post({ utm_campaign: ORIG })).status).toBe(503);
    expect(hubCalls()).toHaveLength(1);
    expect(stripeCalls()).toHaveLength(0);
  });

  test("missing/short secret or bad URL override → no network, no Stripe", async () => {
    for (const env of [{ s: undefined }, { s: "short" }, { s: SECRET, u: "http://stripe-heartbeat.lovable.app" }, { s: SECRET, u: "https://x.app/path" }]) {
      if (env.s) process.env.HUB_ATTRIBUTION_SECRET = env.s; else delete process.env.HUB_ATTRIBUTION_SECRET;
      if (env.u) process.env.HUB_ATTRIBUTION_URL = env.u; else delete process.env.HUB_ATTRIBUTION_URL;
      expect((await post({ utm_campaign: ORIG })).status).toBe(503);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    noLeak();
  });

  test("URL override must be bare https origin", () => {
    expect(resolveRegisterUrl("https://hub.example.app")).toBe("https://hub.example.app/api/public/attribution/register");
    for (const bad of ["http://a.app", "https://u:p@a.app", "https://a.app/?q=1", "https://a.app/x", "nope"]) expect(resolveRegisterUrl(bad)).toBeNull();
  });

  test("each checkout gets a distinct alias/order, new campaigns automatic", async () => {
    fetchMock.mockImplementation((u: string) => Promise.resolve(u === HUB ? CREATED() : STRIPE_OK()));
    await post({ utm_campaign: "Campaign A|1" });
    await post({ utm_campaign: "Brand New B|2" });
    const [a, b] = hubCalls().map((c) => JSON.parse((c[1] as RequestInit).body as string));
    expect(a.alias).not.toBe(b.alias);
    expect(a.order_id).not.toBe(b.order_id);
    expect([a.utm_campaign, b.utm_campaign]).toEqual(["Campaign A|1", "Brand New B|2"]);
  });

  test("no UTM / invalid / macro / generic / alias → no registration, key omitted", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(STRIPE_OK()));
    for (const attribution of [undefined, { utm_campaign: "https://bad.com" }, { utm_campaign: "{{campaign.name}}" }, { utm_campaign: "vets-for-vets" }, { utm_campaign: "vets-for-vets_" + "a".repeat(32) }]) {
      expect((await post({ ...attribution, utm_source: "fb" })).status).toBe(200);
    }
    expect(hubCalls()).toHaveLength(0);
    for (let i = 0; i < 5; i++) {
      expect(stripeForm(i).get("utm_campaign")).toBeNull();
      expect(stripeForm(i).get("utm_campaign")).toBeNull();
      expect(stripeForm(i).get("utm_source")).toBe("fb");
    }
  });
});
