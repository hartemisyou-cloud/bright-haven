import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  resolveCentralUrl,
  Route as Checkout,
  startCentralCheckout,
  type CentralCheckoutBody,
} from "@/routes/api/create-checkout-session";
import { campaignCode } from "@/lib/campaign-code";

type Handler = (ctx: { request: Request }) => Promise<Response>;
const POST = (Checkout as unknown as { options: { server: { handlers: Record<string, Handler> } } }).options.server.handlers.POST;
const CAMPAIGN = "help-lilah-fight-rare-brain-cancer";
const CENTRAL_START = "https://checkout-orquestra-lojas.lovable.app/api/public/checkout/start";
const CENTRAL_KEY = "central_test_only_secret";

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.stubEnv("HUB_ATTRIBUTION_SECRET", "");
  vi.stubEnv("HUB_ATTRIBUTION_URL", "");
  vi.stubEnv("CENTRAL_URL", "https://checkout-orquestra-lojas.lovable.app");
  vi.stubEnv("CENTRAL_CHECKOUT_KEY", CENTRAL_KEY);
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const post = (amount = 50) => POST({
  request: new Request("https://www.mrs-care.org/api/create-checkout-session", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": "Central QA",
      referer: "https://www.mrs-care.org/campaigns/help-lilah-fight-rare-brain-cancer?utm_source=qa",
    },
    body: JSON.stringify({ campaignId: CAMPAIGN, amount }),
  }),
});

const body: CentralCheckoutBody = {
  idempotencyKey: `ord_${"a".repeat(32)}`,
  lines: [{ sku: "MRS-TICKET-50", quantity: 1 }],
  context: {
    amount_cents: 5000,
    currency: "usd",
    cancel_url: "https://www.mrs-care.org/donation/cancelled?campaign_id=cmp_x",
  },
};

describe("central checkout URL validation", () => {
  test("accepts only a bare HTTPS origin and appends the public start path", () => {
    expect(resolveCentralUrl("https://checkout-orquestra-lojas.lovable.app")).toBe(CENTRAL_START);
    expect(resolveCentralUrl("https://checkout-orquestra-lojas.lovable.app/")).toBe(CENTRAL_START);
    for (const value of [
      undefined,
      "",
      "http://checkout-orquestra-lojas.lovable.app",
      "https://checkout-orquestra-lojas.lovable.app/path",
      "https://checkout-orquestra-lojas.lovable.app/?x=1",
      "https://checkout-orquestra-lojas.lovable.app/#x",
      "https://user:pass@checkout-orquestra-lojas.lovable.app",
      "not a URL",
    ]) expect(resolveCentralUrl(value)).toBeNull();
  });
});

describe("central checkout handler", () => {
  test("200 returns the central URL and exact context ", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({
      status: "created",
      attemptId: "attempt_test",
      checkoutUrl: "https://checkout.example/session",
    }));
    const res = await post();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      url: "https://checkout.example/session",
      orderId: expect.stringMatching(/^ord_[0-9a-f]{32}$/),
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(CENTRAL_START);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ Authorization: `Bearer ${CENTRAL_KEY}`, "Content-Type": "application/json" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    const sent = JSON.parse(init.body as string);
    const code = campaignCode(CAMPAIGN);
    expect(sent.idempotencyKey).toMatch(/^ord_[0-9a-f]{32}$/);
    expect(sent.lines).toEqual([{ sku: "MRS-TICKET-50", quantity: 1 }]);
    expect(sent.context).toEqual({
      amount_cents: 5000,
      currency: "usd",
      cancel_url: `https://www.mrs-care.org/donation/cancelled?campaign_id=${code}`,
      client_user_agent: "Central QA",
      landing_page: `https://www.mrs-care.org/campaigns/${CAMPAIGN}`,
    });
    expect(JSON.stringify(sent)).not.toContain("CHECKOUT_SESSION_ID");
  });

  test.each([20, 30, 100, 250, 500])("preset %i maps to its ticket SKU", async (amt) => {
    fetchMock.mockResolvedValueOnce(Response.json({ status: "created", attemptId: "a", checkoutUrl: "https://checkout.example/s" }));
    await post(amt);
    expect(fetchMock.mock.calls[0][0]).toBe(CENTRAL_START);
    expect(JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string).lines).toEqual([{ sku: `MRS-TICKET-${amt}`, quantity: 1 }]);
  });

  test.each([25, 75, 1000])("custom amount %i is refused without any checkout call", async (amt) => {
    const res = await post(amt);
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("central 422 returns 502 with no other provider call and never logs the key", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: "invalid" }, { status: 422 }));
    const res = await post();
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "Could not start checkout" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith("Central checkout failed", { status: 422 });
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(CENTRAL_KEY);
  });

  test.each([
    ["", ""],
    ["https://checkout-orquestra-lojas.lovable.app", ""],
    ["", CENTRAL_KEY],
    ["http://insecure.example", CENTRAL_KEY],
  ])("missing/invalid central configuration (%s) returns 503 with no network call", async (url, key) => {
    vi.stubEnv("CENTRAL_URL", url);
    vi.stubEnv("CENTRAL_CHECKOUT_KEY", key);
    const res = await post();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "Checkout is not configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("central checkout retries", () => {
  test("202 waits and retries with the same idempotency key and serialized body", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ status: "in_progress", retryAfterMs: 100 }, { status: 202 }))
      .mockResolvedValueOnce(Response.json({ status: "created", attemptId: "attempt_test", checkoutUrl: "https://checkout.example/ready" }));
    const result = await startCentralCheckout({ startUrl: CENTRAL_START, secret: CENTRAL_KEY, body });
    expect(result).toEqual({ ok: true, checkoutUrl: "https://checkout.example/ready" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const first = fetchMock.mock.calls[0][1] as RequestInit;
    const second = fetchMock.mock.calls[1][1] as RequestInit;
    expect(second.body).toBe(first.body);
    expect(JSON.parse(second.body as string).idempotencyKey).toBe(body.idempotencyKey);
  });

  test("503 uses three attempts at most before reporting failure", async () => {
    fetchMock.mockResolvedValue(new Response("unavailable", { status: 503 }));
    const result = await startCentralCheckout({ startUrl: CENTRAL_START, secret: CENTRAL_KEY, body });
    expect(result).toEqual({ ok: false, status: 503 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  test("malformed 200 is not retried", async () => {
    fetchMock.mockResolvedValue(Response.json({ status: "created", checkoutUrl: "javascript:alert(1)" }));
    const result = await startCentralCheckout({ startUrl: CENTRAL_START, secret: CENTRAL_KEY, body });
    expect(result).toEqual({ ok: false, status: 200 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
