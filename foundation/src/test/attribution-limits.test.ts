import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Route as Checkout } from "@/routes/api/create-checkout-session";
import { cleanAttributionValue } from "@/lib/attribution-core";
const CENTRAL = "https://central.test/api/public/checkout/start";
const ctxParams = (raw: string) => new URLSearchParams(Object.entries((JSON.parse(raw) as { context: Record<string, string | number> }).context).map(([k, v]) => [k, String(v)]));


type H = (ctx: { request: Request }) => Promise<Response>;
const POST = (Checkout as unknown as { options: { server: { handlers: Record<string, H> } } }).options.server.handlers.POST;
const HUB = "https://stripe-heartbeat.lovable.app/api/public/attribution/register";
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "src", "sck", "csid", "fbclid", "gclid", "ttclid", "fbp", "fbc"];
const LENS = [199, 200, 201, 499, 500, 501, 1000, 5000];

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  process.env.CENTRAL_URL = "https://central.test"; process.env.CENTRAL_CHECKOUT_KEY = "central_test_only";
  process.env.HUB_ATTRIBUTION_SECRET = "s".repeat(48);
  delete process.env.HUB_ATTRIBUTION_URL;
  fetchMock = vi.fn((u: string) =>
    Promise.resolve(u === HUB ? Response.json({ ok: true, status: "created" }, { status: 201 }) : Response.json({ checkoutUrl: "https://shop.test/checkout" })),
  );
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const post = (attribution: Record<string, unknown>) =>
  POST({
    request: new Request("https://www.heartunitedfoundation.org/api/create-checkout-session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ campaignId: "help-lilah-fight-rare-brain-cancer", amount: 20, attribution }),
    }),
  });
const stripe = () => {
  const c = fetchMock.mock.calls.find((x) => x[0] === CENTRAL);
  return c ? ctxParams((c[1] as RequestInit).body as string) : null;
};
const hub = () => {
  const c = fetchMock.mock.calls.find((x) => x[0] === HUB);
  return c ? JSON.parse((c[1] as RequestInit).body as string) : null;
};

describe("long attribution never blocks checkout", () => {
  for (const key of KEYS)
    for (const n of LENS)
      test(`${key} len ${n}`, async () => {
        const r = await post({ [key]: "a".repeat(n) });
        expect(r.status).toBe(200);
        const f = stripe()!;
        expect(f).not.toBeNull();
        if (key === "utm_campaign") {
          expect(hub().utm_campaign.length).toBe(Math.min(n, 200));
          expect(f.get("utm_campaign")).toMatch(/^vets-for-vets_[0-9a-f]{32}$/);
        } else if (key === "fbc") {
          // fbc is never truncated: whole up to 500, otherwise omitted.
          for (const k of ["fbc"])
            expect(f.get(k)?.length ?? null).toBe(n <= 500 ? n : null);
        } else {
          expect(f.get(key)!.length).toBe(Math.min(n, 200));
        }
      });

  for (const n of LENS)
    test(`all keys together len ${n}`, async () => {
      const r = await post(Object.fromEntries(KEYS.map((k) => [k, "b".repeat(n)])));
      expect(r.status).toBe(200);
      const f = stripe()!;
      for (const [k, v] of f)
        if (k !== "landing_page")
          expect(v.length).toBeLessThanOrEqual(k === "fbc" ? 500 : 200);
      expect(f.get("fbc")?.length ?? null).toBe(n <= 500 ? n : null);
    });

  test("unicode/emoji campaign + encoded/spaced source", async () => {
    const camp = "Ajude ❤️ Lilah 🎗️ campanha ção " + "🙏".repeat(300);
    const r = await post({ utm_campaign: camp, utm_source: "face book%20ads  + spaces " + "x ".repeat(400) });
    expect(r.status).toBe(200);
    const h = hub();
    expect(h.utm_campaign.length).toBeLessThanOrEqual(200);
    // Truncation must not leave a lone surrogate (would become U+FFFD / invalid UTF-8 downstream).
    expect(h.utm_campaign).toBe(h.utm_campaign.toWellFormed?.() ?? h.utm_campaign);
    const f = stripe()!;
    expect(f.get("utm_source")!.length).toBeLessThanOrEqual(200);
    expect(f.toString()).not.toContain("Lilah");
  });
});

describe("cleanAttributionValue surrogate-safe truncation", () => {
  // Manual well-formedness check (TS lib predates ES2024 isWellFormed).
  const wellFormed = (s: string) => {
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff) {
        const n = s.charCodeAt(i + 1);
        if (!(n >= 0xdc00 && n <= 0xdfff)) return false;
        i++;
      } else if (c >= 0xdc00 && c <= 0xdfff) return false;
    }
    return true;
  };

  test("199 ascii + emoji: cap drops the dangling high surrogate", () => {
    const out = cleanAttributionValue("a".repeat(199) + "😀")!;
    expect(out).toBe("a".repeat(199));
    expect(out.length).toBe(199);
    expect(wellFormed(out)).toBe(true);
  });

  test("198 ascii + emoji: pair fits and is kept intact", () => {
    const out = cleanAttributionValue("a".repeat(198) + "😀")!;
    expect(out).toBe("a".repeat(198) + "😀");
    expect(out.length).toBe(200);
    expect(wellFormed(out)).toBe(true);
  });

  test("emoji-heavy value truncated at cap stays well-formed", () => {
    const out = cleanAttributionValue("🙏".repeat(300))!;
    expect(out.length).toBeLessThanOrEqual(200);
    expect(wellFormed(out)).toBe(true);
  });

  test("lone high surrogate in input is made safe", () => {
    const out = cleanAttributionValue("campanha\uD83Dfinal")!;
    expect(wellFormed(out)).toBe(true);
    expect(out).toContain("campanha");
    expect(out).toContain("final");
  });

  test("lone low surrogate in input is made safe", () => {
    const out = cleanAttributionValue("campanha\uDE00final")!;
    expect(wellFormed(out)).toBe(true);
  });

  test("surrogate pair split by earlier chars still safe end-to-end via hub", async () => {
    const r = await post({ utm_campaign: "a".repeat(199) + "😀" });
    expect(r.status).toBe(200);
    const h = hub();
    expect(h.utm_campaign).toBe("a".repeat(199));
    expect(wellFormed(h.utm_campaign)).toBe(true);
  });

  test("valid common names pass through unchanged", () => {
    expect(cleanAttributionValue("vets-for-vets")).toBe("vets-for-vets");
    expect(cleanAttributionValue("Ajude a Lilah ❤️")).toBe("Ajude a Lilah ❤️");
    expect(cleanAttributionValue("campanha ção, 2026 (outono) & inverno")).toBe(
      "campanha ção, 2026 (outono) & inverno",
    );
    expect(cleanAttributionValue("a".repeat(200))).toBe("a".repeat(200));
  });
});
