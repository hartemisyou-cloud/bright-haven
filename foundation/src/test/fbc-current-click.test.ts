import { afterEach, expect, test, vi } from "vitest";
import { buildFbc } from "@/lib/attribution-core";
const CENTRAL = "https://central.test/api/public/checkout/start";
const ctxParams = (raw: string) => new URLSearchParams(Object.entries((JSON.parse(raw) as { context: Record<string, string | number> }).context).map(([k, v]) => [k, String(v)]));


// Synthetic click ids (no real IDs in the repo).
const A = "IwClickA_" + "a1-_".repeat(20);
const B = "IwClickB_" + "b2-_".repeat(20);
const TS_A = 1700000000000;
const FBC_A = buildFbc(A, TS_A);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
  vi.useRealTimers();
});

/** Browser stub with a mutable URL and a real cookie jar shared across page loads. */
function browser(jar: Map<string, string>, store: Map<string, string>) {
  const loc = { href: "https://www.heartunitedfoundation.org/", search: "" };
  vi.stubGlobal("document", {
    get cookie() {
      return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
    },
    set cookie(v: string) {
      const [pair] = v.split(";");
      const i = pair.indexOf("=");
      jar.set(pair.slice(0, i), pair.slice(i + 1));
    },
  });
  const fbq = vi.fn();
  vi.stubGlobal("window", { location: loc, fbq });
  const ls = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("sessionStorage", ls);
  const fetchMock = vi.fn(async () => Response.json({ ok: true }));
  vi.stubGlobal("fetch", fetchMock);
  return {
    go(search: string) {
      loc.search = search;
      loc.href = `https://www.heartunitedfoundation.org/campaigns/x${search}`;
    },
    fetchMock,
    fbq,
  };
}

const capi = (f: ReturnType<typeof vi.fn>) =>
  (f.mock.calls as unknown as [string, RequestInit][])
    .filter((c) => String(c[0]).includes("meta-capi"))
    .map((c) => JSON.parse(c[1].body as string));

test("cookie A → URL B: PageView/IC/checkout all carry B; repeat B keeps timestamp; no URL keeps B", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(1790000000000);
  const jar = new Map([["_fbc", FBC_A]]);
  const store = new Map<string, string>();
  const b = browser(jar, store);
  b.go(`?fbclid=${B}&utm_campaign=CampaignB`);
  const { captureAttribution, getAttribution } = await import("@/lib/attribution");
  const { trackMeta } = await import("@/lib/meta-pixel");
  captureAttribution();
  trackMeta("PageView");
  const at = getAttribution();
  trackMeta("InitiateCheckout");
  const expected = buildFbc(B, 1790000000000);
  expect(at.fbc).toBe(expected);
  expect(at.utm_campaign).toBe("CampaignB");
  expect(jar.get("_fbc")).toBe(expected);
  expect(JSON.parse(store.get("hu_first_touch_v1")!).fbc).toBe(expected);
  expect(capi(b.fetchMock).map((x) => x.fbc)).toEqual([expected, expected]);

  // Same click B again later: original timestamp preserved.
  vi.setSystemTime(1790000999000);
  captureAttribution();
  expect(getAttribution().fbc).toBe(expected);
  // Page without fbclid: B kept (fallback unchanged).
  b.go("");
  expect(getAttribution().fbc).toBe(expected);

  // Checkout handler receives B in Session and PaymentIntent metadata.
  const form = await checkout(at);
  expect(form.get("fbc")).toBe(expected);
  expect(form.get("fbc")).toBe(expected);
  expect(form.get("fbc")).not.toContain(A);
});

test("long 201-char fbclid kept whole in fbc", async () => {
  const long = "Iw" + "x".repeat(199);
  expect(long.length).toBe(201);
  const jar = new Map([["_fbc", FBC_A]]);
  const b = browser(jar, new Map());
  b.go(`?fbclid=${long}`);
  const { getAttribution } = await import("@/lib/attribution");
  const fbc = getAttribution().fbc!;
  expect(fbc.endsWith(`.${long}`)).toBe(true);
  expect(fbc.length).toBe(long.length + "fb.1.".length + 13 + 1);
});

test("oversized or unsafe new click → fbc omitted, previous click never used", async () => {
  for (const id of ["z".repeat(600), "bad%3Cid"]) {
    const jar = new Map([["_fbc", FBC_A]]);
    const b = browser(jar, new Map([["hu_first_touch_v1", JSON.stringify({ fbc: FBC_A, fbclid: A })]]));
    b.go(`?fbclid=${id}`);
    const { getAttribution } = await import("@/lib/attribution");
    const { trackMeta } = await import("@/lib/meta-pixel");
    expect(getAttribution().fbc).toBeUndefined();
    trackMeta("PageView");
    expect(capi(b.fetchMock)[0].fbc).toBeUndefined();
    vi.resetModules();
    vi.unstubAllGlobals();
  }
});

test("legacy 200-cut cookie for the same click: repaired with original timestamp", async () => {
  const LONG = ("IwSynthetic_" + "Ab1-_".repeat(40)).slice(0, 192);
  const full = buildFbc(LONG, TS_A);
  const jar = new Map([["_fbc", full.slice(0, 200)]]);
  const b = browser(jar, new Map());
  b.go(`?fbclid=${LONG}`);
  const { getAttribution } = await import("@/lib/attribution");
  expect(getAttribution().fbc).toBe(full);
  expect(jar.get("_fbc")).toBe(full);
});

test("no fbclid in URL: cookie A still used (fallback unchanged)", async () => {
  const b = browser(new Map([["_fbc", FBC_A]]), new Map());
  b.go("?utm_source=x");
  const { getAttribution } = await import("@/lib/attribution");
  expect(getAttribution().fbc).toBe(FBC_A);
});

test("landing_page: literal '@' in path and control/space chars omitted", async () => {
  const { cleanLandingPage } = await import("@/lib/hub-attribution");
  for (const bad of [
    "https://www.heartunitedfoundation.org/a@b",
    "https://www.heartunitedfoundation.org/a\u0001b",
    "https://www.heartunitedfoundation.org/a b",
    " https://www.heartunitedfoundation.org/a\n",
  ])
    expect(cleanLandingPage(bad)).toBeUndefined();
  expect(cleanLandingPage("https://www.heartunitedfoundation.org/campaigns/x")).toBe("https://www.heartunitedfoundation.org/campaigns/x");
});

test("landing_page: mrs-care.org hosts accepted, unrelated host rejected", async () => {
  const { cleanLandingPage } = await import("@/lib/hub-attribution");
  expect(cleanLandingPage("https://www.mrs-care.org/campaigns/x")).toBe("https://www.mrs-care.org/campaigns/x");
  expect(cleanLandingPage("https://mrs-care.org/campaigns/x")).toBe("https://mrs-care.org/campaigns/x");
  expect(cleanLandingPage("https://evil-mrs-care.org/campaigns/x")).toBeUndefined();
});

async function checkout(attribution: Record<string, unknown>) {
  process.env.CENTRAL_URL = "https://central.test"; process.env.CENTRAL_CHECKOUT_KEY = "central_test_only";
  process.env.HUB_ATTRIBUTION_SECRET = "s".repeat(48);
  delete process.env.HUB_ATTRIBUTION_URL;
  const fetchMock = vi.fn(async (u: string) =>
    u.includes("attribution/register")
      ? Response.json({ ok: true, status: "created" }, { status: 201 })
      : Response.json({ checkoutUrl: "https://shop.test/checkout" }),
  );
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { Route } = await import("@/routes/api/create-checkout-session");
  type H = (ctx: { request: Request }) => Promise<Response>;
  const POST = (Route as unknown as { options: { server: { handlers: Record<string, H> } } }).options.server.handlers.POST;
  const r = await POST({
    request: new Request("https://www.heartunitedfoundation.org/api/create-checkout-session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ campaignId: "support-melissas-fight-against-cancer", amount: 20, attribution }),
    }),
  });
  expect(r.status).toBe(200);
  const c = fetchMock.mock.calls.find((x) => x[0] === CENTRAL)!;
  return ctxParams((c as unknown as [string, RequestInit])[1].body as string);
}
