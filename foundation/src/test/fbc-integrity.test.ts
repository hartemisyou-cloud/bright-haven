import { afterEach, expect, test, vi } from "vitest";
import { buildFbc, cleanFbcValue, resolveFbc } from "@/lib/attribution-core";
const CENTRAL = "https://central.test/api/public/checkout/start";
const ctxParams = (raw: string) => new URLSearchParams(Object.entries((JSON.parse(raw) as { context: Record<string, string | number> }).context).map(([k, v]) => [k, String(v)]));


// Synthetic 192-char fbclid, same length/charset as a real ad link (no real ID in repo).
const FBCLID = ("IwSynthetic_" + "Ab1-_".repeat(40)).slice(0, 192);
const TS = 1759737600000; // 13-digit ms timestamp
const FBC = buildFbc(FBCLID, TS);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

function stubBrowser(search: string, cookie = "", stored: Record<string, string> | null = null) {
  const store = new Map<string, string>();
  if (stored) store.set("hu_first_touch_v1", JSON.stringify(stored));
  const written: string[] = [];
  vi.stubGlobal("document", {
    get cookie() {
      return cookie;
    },
    set cookie(v: string) {
      written.push(v);
    },
  });
  vi.stubGlobal("window", { location: { href: `https://x.test/${search}`, search }, fbq: vi.fn() });
  const ls = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) };
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("sessionStorage", ls);
  const fetchMock = vi.fn(async () => Response.json({ ok: true }));
  vi.stubGlobal("fetch", fetchMock);
  return { store, written, fetchMock };
}

test("192-char fbclid builds a 211-char fbc kept whole", () => {
  expect(FBCLID.length).toBe(192);
  expect(FBC.length).toBe(211);
  expect(cleanFbcValue(FBC)).toBe(FBC);
  expect(cleanFbcValue("fb.1.1." + "a".repeat(493))!.length).toBe(500);
  expect(cleanFbcValue("fb.1.1." + "a".repeat(494))).toBeUndefined();
});

test("capture → storage → getAttribution keep the full fbc", async () => {
  const { store } = stubBrowser(`?fbclid=${FBCLID}`);
  const { captureAttribution, getAttribution } = await import("@/lib/attribution");
  captureAttribution();
  const saved = JSON.parse(store.get("hu_first_touch_v1")!);
  expect(saved.fbclid).toBe(FBCLID);
  expect(saved.fbc.length).toBe(211);
  expect(saved.fbc.endsWith(`.${FBCLID}`)).toBe(true);
  const a = getAttribution();
  expect(a.fbc).toBe(saved.fbc);
});

test("_fbc cookie of 211 chars is returned whole", async () => {
  stubBrowser("", `_fbc=${FBC}`);
  const { getAttribution } = await import("@/lib/attribution");
  expect(getAttribution().fbc).toBe(FBC);
});

const OLD_TS = 1700000000000; // original click time, must survive migration
const OLD_FBC = buildFbc(FBCLID, OLD_TS);
const LEGACY = OLD_FBC.slice(0, 200);

test("resolveFbc keeps the original prefix/timestamp and only completes the suffix", () => {
  expect(resolveFbc(LEGACY, FBCLID)).toBe(OLD_FBC);
  expect(resolveFbc(OLD_FBC, FBCLID)).toBe(OLD_FBC);
  // Incomplete fbclid (at old cap) → unrecoverable → omitted.
  expect(resolveFbc(LEGACY, FBCLID, false)).toBeUndefined();
  // Different click: returned unchanged.
  const other = buildFbc("otherClick", OLD_TS);
  expect(resolveFbc(other, FBCLID)).toBe(other);
});

test("legacy stored fbc is repaired with its original timestamp (no Date.now)", async () => {
  const { store } = stubBrowser("", "", { fbclid: FBCLID, fbc: LEGACY });
  const { captureAttribution, getAttribution } = await import("@/lib/attribution");
  captureAttribution();
  const saved = JSON.parse(store.get("hu_first_touch_v1")!);
  expect(saved.fbc).toBe(OLD_FBC);
  expect(saved.fbc.startsWith(`fb.1.${OLD_TS}.`)).toBe(true);
  expect(getAttribution().fbc).toBe(OLD_FBC);
});

test("unrecoverable legacy stored fbc is dropped and not re-derived", async () => {
  const long = "q".repeat(200); // stored fbclid at the old cap: may be cut
  const cut = buildFbc(long, OLD_TS).slice(0, 200);
  const { store } = stubBrowser("", "", { fbclid: long, fbc: cut });
  const { captureAttribution, getAttribution } = await import("@/lib/attribution");
  captureAttribution();
  const saved = JSON.parse(store.get("hu_first_touch_v1")!);
  expect(saved.fbc).toBeUndefined();
  expect(getAttribution().fbc).toBeUndefined();
});

test("legacy _fbc cookie repaired with original timestamp in getAttribution and Pixel", async () => {
  const { written, fetchMock } = stubBrowser(`?fbclid=${FBCLID}`, `_fbc=${LEGACY}`);
  const { getAttribution } = await import("@/lib/attribution");
  expect(getAttribution().fbc).toBe(OLD_FBC);
  const { trackMeta } = await import("@/lib/meta-pixel");
  trackMeta("ViewContent");
  await new Promise((r) => setTimeout(r, 0));
  // Only the repaired value (original timestamp) may be persisted — never a Date.now() one.
  for (const w of written.filter((x) => x.startsWith("_fbc="))) expect(w.slice(5).split(";")[0]).toBe(OLD_FBC);
  const call = (fetchMock.mock.calls as unknown as [string, RequestInit][]).find((x) => String(x[0]).includes("meta-capi"));
  expect(call).toBeTruthy();
  expect(JSON.parse(call![1].body as string).fbc).toBe(OLD_FBC);
});

test("cookie for a different click never represents the new URL click", async () => {
  const other = buildFbc("otherClick", OLD_TS);
  stubBrowser(`?fbclid=${FBCLID}`, `_fbc=${other}`);
  const { getAttribution } = await import("@/lib/attribution");
  const fbc = getAttribution().fbc!;
  expect(fbc).not.toBe(other);
  expect(fbc.endsWith(`.${FBCLID}`)).toBe(true);
});

test("cleanFbcValue never modifies an identifier: exact or omitted", () => {
  expect(cleanFbcValue(`  ${FBC}  `)).toBe(FBC);
  const emoji = "fb.1.1.abc😀def";
  expect(cleanFbcValue(emoji)).toBe(emoji);
  for (const bad of ["fb.1.1.ab<c", "fb.1.1.ab\u0001c", "fb.1.1.ab\uD83Dc", "fb.1.1.ab\uDE00c", "fb.1.1.a'b", "fb.1.1.https://x"])
    expect(cleanFbcValue(bad)).toBeUndefined();
});

test("Pixel helper writes whole _fbc cookie and mirrors it to CAPI", async () => {
  const { written, fetchMock } = stubBrowser(`?fbclid=${FBCLID}`);
  const { trackMeta } = await import("@/lib/meta-pixel");
  trackMeta("ViewContent");
  await new Promise((r) => setTimeout(r, 0));
  const c = written.find((w) => w.startsWith("_fbc="))!;
  const v = c.slice(5).split(";")[0];
  expect(v.length).toBe(211);
  expect(v.endsWith(`.${FBCLID}`)).toBe(true);
  const call = (fetchMock.mock.calls as unknown as [string, RequestInit][]).find((x) => String(x[0]).includes("meta-capi"));
  expect(call).toBeTruthy();
  expect(JSON.parse(call![1].body as string).fbc).toBe(v);
});

test("Pixel helper omits _fbc when it would exceed 500", async () => {
  const { written } = stubBrowser(`?fbclid=${"z".repeat(600)}`);
  const { trackMeta } = await import("@/lib/meta-pixel");
  trackMeta("ViewContent");
  expect(written.some((w) => w.startsWith("_fbc="))).toBe(false);
});

const HUB = "https://stripe-heartbeat.lovable.app/api/public/attribution/register";
async function checkout(attribution: Record<string, unknown>) {
  process.env.CENTRAL_URL = "https://central.test"; process.env.CENTRAL_CHECKOUT_KEY = "central_test_only";
  process.env.HUB_ATTRIBUTION_SECRET = "s".repeat(48);
  delete process.env.HUB_ATTRIBUTION_URL;
  const fetchMock = vi.fn((u: string) =>
    Promise.resolve(u === HUB ? Response.json({ ok: true, status: "created" }, { status: 201 }) : Response.json({ checkoutUrl: "https://shop.test/checkout" })),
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
      body: JSON.stringify({ campaignId: "support-melissas-fight-against-cancer", amount: 50, attribution }),
    }),
  });
  const c = fetchMock.mock.calls.find((x) => x[0] === CENTRAL);
  return { status: r.status, form: c ? ctxParams(((c as unknown[])[1] as RequestInit).body as string) : null };
}

test("checkout handler sends the 211-char fbc whole to Session and PaymentIntent", async () => {
  const { status, form } = await checkout({ fbclid: FBCLID, fbc: FBC, fbp: "fb.1.1759737600000.1234567890", utm_source: "qa" });
  expect(status).toBe(200);
  for (const k of ["fbc"]) {
    expect(form!.get(k)).toBe(FBC);
    expect(form!.get(k)!.endsWith(FBCLID)).toBe(true);
  }
  expect(form!.get("fbclid")).toBe(FBCLID);
});

test("checkout handler omits fbc over 500 without blocking", async () => {
  const { status, form } = await checkout({ fbc: "fb.1.1." + "a".repeat(600), utm_source: "qa" });
  expect(status).toBe(200);
  expect(form!.get("fbc")).toBeNull();
  expect(form!.get("fbc")).toBeNull();
  expect(form!.get("utm_source")).toBe("qa");
});
