import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

function stubBrowser(getCookie: () => string) {
  const fetchMock = vi.fn(async () => Response.json({ ok: true }));
  vi.stubGlobal("document", {
    get cookie() {
      return getCookie();
    },
    set cookie(_v: string) {},
  });
  vi.stubGlobal("window", { location: { href: "https://x.test/", search: "" }, fbq: vi.fn() });
  vi.stubGlobal("localStorage", { getItem: () => null, setItem() {}, removeItem() {} });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test.each([
  ["malformed _fbp", () => "_fbp=%"],
  ["malformed _fbc", () => "_fbp=fb.1.1.2; _fbc=%E0%A4%A"],
  [
    "cookie getter SecurityError",
    () => {
      throw new DOMException("denied", "SecurityError");
    },
  ],
])("trackMeta never throws with %s and still mirrors the event", async (_label, getter) => {
  const fetchMock = stubBrowser(getter);
  const { trackMeta, trackMetaPageView } = await import("@/lib/meta-pixel");
  expect(() => trackMeta("InitiateCheckout", { customData: { value: 20 } })).not.toThrow();
  expect(() => trackMetaPageView()).not.toThrow();
  const w = window as unknown as { fbq: ReturnType<typeof vi.fn> };
  expect(w.fbq).toHaveBeenCalledTimes(2);
  // Browser and server events still share the same event ID (dedup).
  await Promise.resolve();
  const firstBody = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
  expect(firstBody.eventName).toBe("InitiateCheckout");
  expect(firstBody.eventId).toBe(w.fbq.mock.calls[0][3].eventID);
});
