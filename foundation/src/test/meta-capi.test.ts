import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Route } from "@/routes/api/public/meta-capi";

type Handler = (ctx: { request: Request }) => Promise<Response>;
const POST = (Route.options as unknown as { server: { handlers: { POST: Handler } } }).server.handlers.POST;

const TOKEN = "test_token_value_not_real";
const PIXEL = "1152582120494215";
const ORIGIN = "https://www.heartunitedfoundation.org";

function req(body: unknown, headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}/api/public/meta-capi`, {
    method: "POST",
    headers: { "content-type": "application/json", host: "www.heartunitedfoundation.org", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
const ok = (eventName: string, extra: Record<string, unknown> = {}) => ({
  eventName,
  eventId: "evt-123",
  eventSourceUrl: `${ORIGIN}/campaigns/x`,
  fbp: "fb.1.1700000000000.123",
  ...extra,
});

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  process.env.META_PIXEL_ID = PIXEL;
  process.env.META_CAPI_ACCESS_TOKEN = TOKEN;
  fetchMock = vi.fn(async () => Response.json({ events_received: 1 }));
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const ALLOWED = ["PageView", "ViewContent", "Search", "InitiateCheckout", "AddPaymentInfo", "Lead", "Contact", "CompleteRegistration"];

describe("meta-capi allowlist", () => {
  for (const e of ALLOWED) {
    test(`accepts ${e}`, async () => {
      const r = await POST({ request: req(ok(e)) });
      expect(await r.json()).toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  }
  for (const e of ["Purchase", "Donate", "purchase", "Subscribe", "StartTrial"]) {
    test(`rejects ${e} even with token configured`, async () => {
      const r = await POST({ request: req(ok(e)) });
      expect(r.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  }
});

describe("meta-capi request to Meta", () => {
  test("token in body only, never URL or headers; event_id preserved", async () => {
    await POST({ request: req(ok("ViewContent", { customData: { value: 0, currency: "USD" } })) });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`https://graph.facebook.com/v21.0/${PIXEL}/events`);
    expect(url).not.toContain(TOKEN);
    expect(JSON.stringify(init.headers)).not.toContain(TOKEN);
    const body = JSON.parse(init.body as string);
    expect(body.access_token).toBe(TOKEN);
    expect(body.data[0]).toMatchObject({
      event_name: "ViewContent",
      event_id: "evt-123",
      action_source: "website",
      event_source_url: `${ORIGIN}/campaigns/x`,
      custom_data: { value: 0, currency: "USD" },
    });
    expect(body.data[0].user_data.fbp).toBe("fb.1.1700000000000.123");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  test("hashes email, never sends it raw", async () => {
    await POST({ request: req(ok("Lead", { userData: { email: " A@B.com " } })) });
    const body = (fetchMock.mock.calls[0][1] as RequestInit).body as string;
    expect(body).not.toContain("a@b.com");
    expect(JSON.parse(body).data[0].user_data.em[0]).toMatch(/^[0-9a-f]{64}$/);
  });

  test("events_received != 1 → ok:false, logs without token", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ events_received: 0 }));
    const r = await POST({ request: req(ok("PageView")) });
    expect(await r.json()).toEqual({ ok: false });
    const logged = JSON.stringify((console.error as unknown as { mock: { calls: unknown[] } }).mock.calls);
    expect(logged).not.toContain(TOKEN);
  });

  test("Meta HTTP error → ok:false, sanitized log", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({ error: { code: 190, type: "OAuthException", message: `bad ${TOKEN}` } }, { status: 400 }),
    );
    const r = await POST({ request: req(ok("PageView")) });
    expect(await r.json()).toEqual({ ok: false });
    const logged = JSON.stringify((console.error as unknown as { mock: { calls: unknown[] } }).mock.calls);
    expect(logged).toContain("190");
    expect(logged).not.toContain(TOKEN);
  });

  test("network failure/timeout → ok:false", async () => {
    fetchMock.mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"));
    const r = await POST({ request: req(ok("PageView")) });
    expect(await r.json()).toEqual({ ok: false });
  });
});

describe("meta-capi validation", () => {
  test("missing token → not_configured, no Meta call", async () => {
    delete process.env.META_CAPI_ACCESS_TOKEN;
    const r = await POST({ request: req(ok("PageView")) });
    expect(await r.json()).toMatchObject({ error: "not_configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
  test("malformed JSON → 400", async () => {
    expect((await POST({ request: req("{not json") })).status).toBe(400);
  });
  test("wrong types → 400", async () => {
    expect((await POST({ request: req({ eventName: 5, eventId: "x", eventSourceUrl: ORIGIN }) })).status).toBe(400);
  });
  test("non-URL source → 400", async () => {
    expect((await POST({ request: req(ok("PageView", { eventSourceUrl: "nope" })) })).status).toBe(400);
  });
  test("foreign-origin event_source_url → 400", async () => {
    const r = await POST({ request: req(ok("PageView", { eventSourceUrl: "https://evil.example/x" })) });
    expect(r.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  test("javascript: scheme → 400", async () => {
    const r = await POST({ request: req(ok("PageView", { eventSourceUrl: "javascript:alert(1)" })) });
    expect(r.status).toBe(400);
  });
  test("pixel env mismatch warns but does not switch pixel", async () => {
    process.env.META_PIXEL_ID = "111";
    await POST({ request: req(ok("PageView")) });
    expect(console.warn).toHaveBeenCalled();
    expect(fetchMock.mock.calls[0][0]).toContain("/111/events");
  });
});

describe("meta-capi fbc handling", () => {
  const sent = () => JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).data[0].user_data;
  test("fbc > 4000 is omitted, event still accepted", async () => {
    const r = await POST({ request: req(ok("ViewContent", { fbc: "fb.1.1." + "a".repeat(4100) })) });
    expect(await r.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sent().fbc).toBeUndefined();
  });
  test("fbc 501 omitted; 211 kept exactly", async () => {
    await POST({ request: req(ok("ViewContent", { fbc: "fb.1.1." + "a".repeat(494) })) });
    expect(sent().fbc).toBeUndefined();
    fetchMock.mockClear();
    const fbc = "fb.1.1759737600000." + "b".repeat(192);
    await POST({ request: req(ok("ViewContent", { fbc })) });
    expect(sent().fbc).toBe(fbc);
  });
});

describe("meta-capi custom_data sanitization (no sensitive text to Meta)", () => {
  const cd = () => JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).data[0].custom_data;
  test("drops titles/categories/slugs, keeps neutral numeric fields", async () => {
    const id = "cmp_" + "a".repeat(32);
    await POST({ request: req(ok("InitiateCheckout", { customData: {
      value: 50, currency: "USD", content_type: "product", num_items: 1,
      content_name: "Support Melissa's fight against cancer", content_category: "Medical",
      content_ids: [id, "support-melissas-fight-against-cancer"],
    } })) });
    expect(cd()).toEqual({ value: 50, currency: "USD", content_type: "product", num_items: 1, content_ids: [id] });
    expect(JSON.stringify(cd())).not.toMatch(/cancer|medical/i);
  });
  test("non-numeric value dropped", async () => {
    await POST({ request: req(ok("InitiateCheckout", { customData: { value: "50", currency: "EUR" } })) });
    expect(cd()).toEqual({});
  });
});

describe("meta-capi client IP selection", () => {
  const ud = () => JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).data[0].user_data;
  test("native IPv6 from Vercel header preserved as-is", async () => {
    await POST({ request: req(ok("PageView"), { "x-vercel-forwarded-for": "2001:db8::1", "x-real-ip": "203.0.113.9" }) });
    expect(ud().client_ip_address).toBe("2001:db8::1");
  });
  test("forged cf-connecting-ip ignored; IPv4 not converted", async () => {
    await POST({ request: req(ok("PageView"), { "cf-connecting-ip": "2001:db8::bad", "x-real-ip": "203.0.113.9" }) });
    expect(ud().client_ip_address).toBe("203.0.113.9");
  });
  test("invalid IP omitted", async () => {
    await POST({ request: req(ok("PageView"), { "x-real-ip": "not-an-ip<script>" }) });
    expect(ud().client_ip_address).toBeUndefined();
  });
});
