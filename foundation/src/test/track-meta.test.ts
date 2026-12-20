// Simulated browser globals (no DOM library): window, document.cookie, fbq, fetch.
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

let cookieJar: Record<string, string>;
let fbq: ReturnType<typeof vi.fn>;
let fetchMock: ReturnType<typeof vi.fn>;

function setup(href: string, cookies: Record<string, string> = {}) {
  cookieJar = { ...cookies };
  fbq = vi.fn();
  fetchMock = vi.fn(async () => Response.json({ ok: true }));
  const url = new URL(href);
  const store = new Map<string, string>();
  const doc = {
    get cookie() {
      return Object.entries(cookieJar).map(([k, v]) => `${k}=${v}`).join("; ");
    },
    set cookie(v: string) {
      const [pair] = v.split(";");
      const i = pair.indexOf("=");
      cookieJar[pair.slice(0, i)] = pair.slice(i + 1);
    },
  };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", { location: { href, search: url.search }, fbq });
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  vi.stubGlobal("fetch", fetchMock);
}

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

const capiBody = () => JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);

describe("trackMeta", () => {
  test("same event_id on Pixel and CAPI; custom data passed through", async () => {
    setup("https://www.heartunitedfoundation.org/campaigns/x", { _fbp: "fb.1.1.999" });
    const { trackMeta } = await import("@/lib/meta-pixel");
    trackMeta("InitiateCheckout", { customData: { value: 50, currency: "USD", num_items: 1 } });
    const [cmd, name, data, opts] = fbq.mock.calls[0];
    expect([cmd, name]).toEqual(["track", "InitiateCheckout"]);
    expect(data).toEqual({ value: 50, currency: "USD", num_items: 1 });
    const body = capiBody();
    expect(body.eventId).toBe((opts as { eventID: string }).eventID);
    expect(body.eventName).toBe("InitiateCheckout");
    expect(body.customData.value).toBe(50); // dollars, not cents
    expect(body.fbp).toBe("fb.1.1.999");
    expect(fetchMock.mock.calls[0][0]).toBe("/api/public/meta-capi");
    expect((fetchMock.mock.calls[0][1] as RequestInit).keepalive).toBe(true);
  });

  test("derives _fbc from fbclid when cookie absent; new URL click replaces old _fbc", async () => {
    setup("https://www.heartunitedfoundation.org/?fbclid=ABC123");
    let m = await import("@/lib/meta-pixel");
    m.trackMeta("PageView");
    expect(capiBody().fbc).toMatch(/^fb\.1\.\d{13}\.ABC123$/);
    expect(cookieJar._fbp).toMatch(/^fb\.1\.\d{13}\.\d+$/);

    vi.resetModules();
    setup("https://www.heartunitedfoundation.org/?fbclid=NEW", { _fbc: "fb.1.5.OLD" });
    m = await import("@/lib/meta-pixel");
    m.trackMeta("PageView");
    expect(capiBody().fbc).toMatch(/^fb\.1\.\d{13}\.NEW$/);
    expect(cookieJar._fbc).toBe(capiBody().fbc);

    vi.resetModules();
    setup("https://www.heartunitedfoundation.org/", { _fbc: "fb.1.5.OLD" });
    m = await import("@/lib/meta-pixel");
    m.trackMeta("PageView");
    expect(capiBody().fbc).toBe("fb.1.5.OLD"); // no click in URL: cookie kept
  });

  test("unique event ids per call (route-change PageViews)", async () => {
    setup("https://www.heartunitedfoundation.org/");
    const { trackMetaPageView } = await import("@/lib/meta-pixel");
    trackMetaPageView();
    trackMetaPageView();
    const ids = fetchMock.mock.calls.map((c) => JSON.parse((c[1] as RequestInit).body as string).eventId);
    expect(ids[0]).not.toBe(ids[1]);
  });

  test("no fbq loaded → still sends CAPI, never throws", async () => {
    setup("https://www.heartunitedfoundation.org/");
    (window as unknown as { fbq?: unknown }).fbq = undefined;
    const { trackMeta } = await import("@/lib/meta-pixel");
    expect(() => trackMeta("ViewContent")).not.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("attribution", () => {
  test("URL UTMs override stored; stored fill gaps; URL values rejected", async () => {
    setup("https://www.heartunitedfoundation.org/?utm_source=a&utm_medium=b&fbclid=F1");
    let m = await import("@/lib/attribution");
    m.captureAttribution();
    vi.resetModules();
    // new page, new utm_source, no medium, URL-looking gclid
    const prev = localStorage.getItem("hu_first_touch_v1");
    setup("https://www.heartunitedfoundation.org/c?utm_source=z&gclid=https://evil.com");
    localStorage.setItem("hu_first_touch_v1", prev!);
    m = await import("@/lib/attribution");
    m.captureAttribution();
    const a = m.getAttribution();
    expect(a.utm_source).toBe("z");
    expect(a.utm_medium).toBe("b");
    expect(a.fbclid).toBe("F1");
    expect(a.gclid).toBeUndefined();
    expect(a.fbc).toMatch(/^fb\.1\.\d+\.F1$/);
  });
});

describe("trackMeta runtime event-name guard", () => {
  for (const bad of [undefined, "", "__missing_event", "Purchase", "Donate", 5]) {
    test(`blocks ${String(bad)}`, async () => {
      setup("https://www.heartunitedfoundation.org/");
      const { trackMeta } = await import("@/lib/meta-pixel");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      trackMeta(bad as any);
      expect(fbq).not.toHaveBeenCalled();
      expect(fetchMock).not.toHaveBeenCalled();
    });
  }
});
