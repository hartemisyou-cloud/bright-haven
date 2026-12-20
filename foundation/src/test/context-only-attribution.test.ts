import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createHmac } from "node:crypto";
import { Route } from "@/routes/api/create-checkout-session";
import { CONTEXT_TIMEOUT_MS, registerAttribution } from "@/lib/hub-attribution";
import { campaignCode } from "@/lib/campaign-code";
const CENTRAL = "https://central.test/api/public/checkout/start";
const ctxParams = (raw: string) => new URLSearchParams(Object.entries((JSON.parse(raw) as { context: Record<string, string | number> }).context).map(([k, v]) => [k, String(v)]));


type Handler = (ctx: { request: Request }) => Promise<Response>;
const POST = (Route as unknown as { options: { server: { handlers: Record<string, Handler> } } }).options.server.handlers.POST;
const HUB = "https://stripe-heartbeat.lovable.app/api/public/attribution/register";
const SECRET = "test-only-" + "s".repeat(48);
const CAMPAIGN = "support-melissas-fight-against-cancer";
let network: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.stubEnv("CENTRAL_URL", "https://central.test"); vi.stubEnv("CENTRAL_CHECKOUT_KEY", "central_test_only");
  vi.stubEnv("HUB_ATTRIBUTION_SECRET", SECRET);
  vi.stubEnv("HUB_ATTRIBUTION_URL", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  network = vi.fn(async () => Response.json({ checkoutUrl: "https://shop.test/checkout" }));
  vi.stubGlobal("fetch", network);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); });
const post = (attribution: Record<string, unknown> = {}, headers: Record<string, string> = { "user-agent": "LOCAL QA" }) => POST({ request: new Request("https://www.heartunitedfoundation.org/api/create-checkout-session", {
  method: "POST", headers, body: JSON.stringify({ campaignId: CAMPAIGN, amount: 20, attribution }),
}) });

function exactCentral(orderId: string, additional: Record<string, string> = {}) {
  const call = network.mock.calls.find((c) => c[0] === CENTRAL);
  expect(call).toBeDefined();
  if (!call) throw new Error("missing mocked central request");
  const form = ctxParams((call[1] as RequestInit).body as string);
  const body = JSON.parse((call[1] as RequestInit).body as string) as { idempotencyKey: string; lines: unknown };
  expect(body.idempotencyKey).toBe(orderId);
  expect(body.lines).toEqual([{ sku: "MRS-TICKET-20", quantity: 1 }]);
  for (const [k, v] of Object.entries(additional)) expect(form.get(k)).toBe(v);
  return form;
}

test.each([undefined, "{{campaign.name}}|{{campaign.id}}", "campaign.name|campaign.id", "vets-for-vets"])("invalid/absent campaign %s → signed private context null, exact central context", async (campaign) => {
  network.mockImplementation(async (u: string) => u === HUB ? Response.json({ ok: true, status: "created" }, { status: 201 }) : Response.json({ checkoutUrl: "https://shop.test/checkout" }));
  const res = await post({ utm_campaign: campaign, utm_id: "120255369522820119", fbc: "fb.1.1700000000000.COMPLETE" }, {
    "user-agent": "LOCAL QA", "x-vercel-forwarded-for": "2001:db8::7", referer: "https://www.heartunitedfoundation.org/campaigns/x?email=never-send#x",
  });
  expect(res.status).toBe(200);
  const result = await res.json();
  const call = network.mock.calls[0];
  expect(call[0]).toBe(HUB);
  const init = call[1] as RequestInit;
  const body = JSON.parse(init.body as string);
  expect(body).toEqual({ order_id: result.orderId, alias: expect.stringMatching(/^vets-for-vets_[0-9a-f]{32}$/), amount: 2000, currency: "usd", utm_campaign: null, client_ip_address: "2001:db8::7", client_user_agent: "LOCAL QA", landing_page: "https://www.heartunitedfoundation.org/campaigns/x" });
  const headers = init.headers as Record<string,string>;
  expect(headers["X-Hub-Signature"]).toBe("v1=" + createHmac("sha256", SECRET).update(`${headers["X-Hub-Timestamp"]}.${init.body}`).digest("hex"));
  const form = exactCentral(result.orderId, { utm_id: "120255369522820119", fbc: "fb.1.1700000000000.COMPLETE" });
  expect(form.toString()).not.toContain(body.alias);
});

test.each(["old-hub", "500", "network", "config"])("context-only %s failure → one attempt or none, donation continues", async (failure) => {
  if (failure === "config") vi.stubEnv("HUB_ATTRIBUTION_SECRET", "");
  network.mockImplementation(async (u: string) => {
    if (u !== HUB) return Response.json({ checkoutUrl: "https://shop.test/checkout" });
    if (failure === "network") throw new Error("unavailable");
    return failure === "old-hub" ? Response.json({ ok: false, error: "unknown_field" }, { status: 400 }) : new Response("", { status: 500 });
  });
  const res = await post();
  expect(res.status).toBe(200);
  expect(network.mock.calls.filter((c) => c[0] === HUB)).toHaveLength(failure === "config" ? 0 : 1);
  exactCentral((await res.json()).orderId);
  const logs = JSON.stringify(vi.mocked(console.error).mock.calls);
  for (const v of [SECRET, "LOCAL QA", "2001:db8", "campaigns/x"]) expect(logs).not.toContain(v);
});

test("context timeout is 1000ms, one call, then donation continues", async () => {
  vi.useFakeTimers();
  network.mockImplementation((u: string, init: RequestInit) => u === HUB
    ? new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(new Error("timeout"))))
    : Promise.resolve(Response.json({ checkoutUrl: "https://shop.test/checkout" })));
  const pending = post();
  await vi.advanceTimersByTimeAsync(0); // HMAC uses real WebCrypto async work
  await vi.waitFor(() => expect(network).toHaveBeenCalledTimes(1));
  expect(CONTEXT_TIMEOUT_MS).toBe(1000);
  await vi.advanceTimersByTimeAsync(1000);
  const res = await pending;
  expect(res.status).toBe(200);
  expect(network.mock.calls.filter((c) => c[0] === HUB)).toHaveLength(1);
});

test("no valid context and no campaign makes no useless hub call", async () => {
  const res = await post({}, { "user-agent": "x".repeat(513), "x-vercel-forwarded-for": "not-ip", referer: "https://elsewhere.example" });
  expect(res.status).toBe(200);
  expect(network.mock.calls.filter((c) => c[0] === HUB)).toHaveLength(0);
  exactCentral((await res.json()).orderId);
  network.mockClear();
  await registerAttribution({ orderId: "ord_test", alias: "private", amountCents: 2000, utmCampaign: null });
  expect(network).not.toHaveBeenCalled();
});

test("valid campaign still fail-closed on old/network errors, original never sent to Stripe", async () => {
  network.mockResolvedValue(new Response("", { status: 500 }));
  const res = await post({ utm_campaign: "Real Name|120255369522820119" });
  expect(res.status).toBe(503);
  expect(network.mock.calls.filter((c) => c[0] === HUB)).toHaveLength(3);
  expect(network.mock.calls.filter((c) => c[0] === CENTRAL)).toHaveLength(0);
});