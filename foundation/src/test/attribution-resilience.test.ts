import { afterEach, expect, test, vi } from "vitest";
import { cleanAttributionValue } from "@/lib/attribution-core";
import { parseAttributionSearch, stringifyAttributionSearch, withoutDonate } from "@/lib/attribution-search";

vi.mock("@/lib/presence", () => ({ getSessionId: () => "test-session" }));
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules(); });

function browser(search: string, mode: "read" | "write" | "both" | "json" | "ok" = "both", cached = {}) {
  const data = new Map([["hu_first_touch_v1", JSON.stringify(cached)]]);
  const storage = {
    getItem: vi.fn((key: string) => {
      if (mode === "read" || mode === "both") throw new Error("blocked");
      return mode === "json" ? "{broken" : data.get(key) ?? null;
    }),
    setItem: vi.fn((key: string, value: string) => {
      if (mode === "write" || mode === "both") throw new Error("blocked");
      data.set(key, value);
    }),
  };
  const location = { search, pathname: "/campaigns/x", hash: "#story" };
  vi.stubGlobal("window", { location });
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("sessionStorage", storage);
  vi.stubGlobal("document", { get cookie() { return ""; }, set cookie(_v: string) { /* blocked cookies */ } });
  return { location, data, storage };
}

test.each(["read", "write", "both", "json"] as const)("capture survives SPA with %s storage failures; current URL wins", async (mode) => {
  const b = browser("?donate=1&utm_campaign=Real%20Name%7C120255369522820110&fbclid=Iw" + "x".repeat(199), mode);
  const at = await import("@/lib/attribution");
  at.captureAttribution();
  const first = at.getAttribution();
  expect(first.utm_campaign).toBe("Real Name|120255369522820110");
  expect(first.fbc?.endsWith(".Iw" + "x".repeat(199))).toBe(true);
  b.location.search = "";
  expect(at.getAttribution().utm_campaign).toBe(first.utm_campaign);
  expect(at.getAttribution().fbc).toBe(first.fbc); // blocked cookies: memory keeps original timestamp
  b.location.search = "?utm_campaign=Next%20Name%7C2";
  expect(at.getAttribution().utm_campaign).toBe("Next Name|2");
});

test("memory updated before JSON serialization fails, both storages unavailable", async () => {
  const b = browser("?utm_campaign=Unicode%20%C3%A7%C3%A3o%20%F0%9F%99%8F");
  const at = await import("@/lib/attribution");
  vi.spyOn(JSON, "stringify").mockImplementation(() => { throw new Error("JSON blocked"); });
  at.captureAttribution();
  b.location.search = "";
  expect(at.getAttribution().utm_campaign).toBe("Unicode ção 🙏");
});

test("session fallback used when local read fails; caches sanitize and reject templates", async () => {
  browser("", "both");
  vi.stubGlobal("sessionStorage", {
    getItem: () => JSON.stringify({ utm_campaign: "campaign.name|campaign.id", utm_source: "Facebook", email: "private" }),
    setItem: vi.fn(),
  });
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBeUndefined();
  expect(at.getAttribution().utm_source).toBe("Facebook");
  expect(at.getAttribution()).not.toHaveProperty("email");
});

test("session keeps newer campaign after failed local writes and reload without query", async () => {
  const b = browser("?utm_campaign=New&fbclid=NewClick", "write", {
    utm_campaign: "Old", fbclid: "OldClick", fbc: "fb.1.1700000000000.OldClick",
  });
  const session = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => session.get(key) ?? null,
    setItem: (key: string, value: string) => session.set(key, value),
  });
  const at = await import("@/lib/attribution");
  const captured = at.getAttribution();
  expect(captured.utm_campaign).toBe("New");
  expect(captured.fbc?.endsWith(".NewClick")).toBe(true);
  expect(JSON.parse(b.data.get("hu_first_touch_v1") ?? "{}").utm_campaign).toBe("Old");
  delete window.__huAttribution;
  b.location.search = "";
  const reloaded = at.getAttribution();
  expect(reloaded.utm_campaign).toBe("New");
  expect(reloaded.fbc).toBe(captured.fbc);
  expect(JSON.parse(session.get("hu_first_touch_v1") ?? "{}").utm_campaign).toBe("New");
});

test.each([{}, { utm_source: "Facebook" }])("session deletion snapshot %j does not resurrect local campaign on reload", async (remaining) => {
  const b = browser("?utm_campaign=%7B%7Bcampaign.name%7D%7D", "write", {
    ...remaining, utm_campaign: "Old",
  });
  const session = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => session.get(key) ?? null,
    setItem: (key: string, value: string) => session.set(key, value),
  });
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBeUndefined();
  expect(JSON.parse(session.get("hu_first_touch_v1") ?? "null")).toEqual({ ...remaining, __huVersion: expect.any(Number) });
  delete window.__huAttribution;
  b.location.search = "";
  expect(at.getAttribution().utm_campaign).toBeUndefined();
  expect(JSON.parse(session.get("hu_first_touch_v1") ?? "null")).toEqual({ ...remaining, __huVersion: expect.any(Number) });
  expect(JSON.parse(b.data.get("hu_first_touch_v1") ?? "{}").utm_campaign).toBe("Old");
});

test.each(["missing", "read failure", "invalid JSON", "invalid shape"])("legacy local attribution used when session has %s", async (mode) => {
  browser("", "ok", { utm_campaign: "Legacy", fbc: "fb.1.1700000000000.LegacyClick" });
  vi.stubGlobal("sessionStorage", {
    getItem: () => {
      if (mode === "read failure") throw new Error("blocked");
      return mode === "invalid JSON" ? "{broken" : mode === "invalid shape" ? "[]" : null;
    },
    setItem: vi.fn(),
  });
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBe("Legacy");
  expect(at.getAttribution().fbc).toBe("fb.1.1700000000000.LegacyClick");
});

function partialStores(blocked: "localStorage" | "sessionStorage", search: string) {
  const b = browser(search);
  const maps = {
    localStorage: new Map([["hu_first_touch_v1", JSON.stringify({ utm_campaign: "Old", __huVersion: 100 })]]),
    sessionStorage: new Map([["hu_first_touch_v1", JSON.stringify({ utm_campaign: "Old", __huVersion: 100 })]]),
  };
  for (const name of ["localStorage", "sessionStorage"] as const) {
    vi.stubGlobal(name, {
      getItem: (key: string) => maps[name].get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (name === blocked) throw new Error("read only");
        maps[name].set(key, value);
      },
      removeItem: () => { throw new Error("removal blocked"); },
    });
  }
  return { ...b, maps };
}

test.each(["localStorage", "sessionStorage"] as const)("fresh snapshot wins reload when %s cannot write or remove", async (blocked) => {
  const b = partialStores(blocked, "?utm_campaign=New");
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBe("New");
  expect(JSON.parse(b.maps[blocked].get("hu_first_touch_v1") ?? "{}").utm_campaign).toBe("Old");
  vi.stubGlobal("window", { location: b.location }); // full window lifecycle reset
  b.location.search = "";
  expect(at.getAttribution().utm_campaign).toBe("New");
});

test.each(["localStorage", "sessionStorage"] as const)("versioned empty snapshot prevents resurrection when %s is read only", async (blocked) => {
  const b = partialStores(blocked, "?utm_campaign=%7B%7Bcampaign.id%7D%7D");
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBeUndefined();
  const writable = blocked === "localStorage" ? "sessionStorage" : "localStorage";
  expect(JSON.parse(b.maps[writable].get("hu_first_touch_v1") ?? "null")).toEqual({ __huVersion: expect.any(Number) });
  vi.stubGlobal("window", { location: b.location });
  b.location.search = "";
  expect(at.getAttribution().utm_campaign).toBeUndefined();
});

test("versions increase with frozen clock, initialize from newest cache and never leave allowlisted payload", async () => {
  const b = partialStores("sessionStorage", "");
  vi.spyOn(Date, "now").mockReturnValue(1000);
  b.maps.localStorage.set("hu_first_touch_v1", JSON.stringify({ utm_campaign: "Latest", __huVersion: 5000, email: "private", landing_page: "https://private.example" }));
  const at = await import("@/lib/attribution");
  const first = at.getAttribution();
  expect(first.utm_campaign).toBe("Latest");
  expect(first).not.toHaveProperty("__huVersion");
  expect(first).not.toHaveProperty("email");
  expect(first).not.toHaveProperty("landing_page");
  expect(JSON.parse(b.maps.localStorage.get("hu_first_touch_v1") ?? "{}").__huVersion).toBe(5001);
  b.location.search = "?utm_campaign=Next";
  at.captureAttribution();
  expect(JSON.parse(b.maps.localStorage.get("hu_first_touch_v1") ?? "{}").__huVersion).toBe(5002);
  expect(b.maps.localStorage.get("hu_first_touch_v1")).not.toContain("private");
});

test.each([null, "999999", -1, 1.5, Number.MAX_SAFE_INTEGER, {}, []])("invalid version %j cannot outrank valid cache", async (version) => {
  const b = partialStores("sessionStorage", "");
  b.maps.sessionStorage.set("hu_first_touch_v1", JSON.stringify({ utm_campaign: "Malformed", __huVersion: version }));
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBe("Old");
});

test.each([undefined, 1234])("equal versions %s prefer session including legacy snapshots", async (version) => {
  const b = partialStores("sessionStorage", "");
  b.maps.localStorage.set("hu_first_touch_v1", JSON.stringify({ utm_campaign: "Local", __huVersion: version }));
  b.maps.sessionStorage.set("hu_first_touch_v1", JSON.stringify({ utm_campaign: "Session", __huVersion: version }));
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBe("Session");
});

test.each(["{{campaign.name}}|{{campaign.id}}", "campaign.name|campaign.id", "adset.name|adset.id", "ad.name|ad.id", "placement", "", "https://private.example"])("explicit invalid URL %s deletes stale same key even after SPA", async (value) => {
  const b = browser("", "write", { utm_campaign: "Previous real campaign", utm_source: "fb" });
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBe("Previous real campaign");
  b.location.search = "?utm_campaign=" + encodeURIComponent(value);
  expect(at.getAttribution().utm_campaign).toBeUndefined();
  b.location.search = "";
  expect(at.getAttribution().utm_campaign).toBeUndefined();
  expect(at.getAttribution().utm_source).toBe("fb");
});

test.each(["{{ad.id}}", "ad.name", "campaign.id", "adset.name", "Placement", "live {{campaign.name}}", "ad.name|123"])("raw macro %s rejected before sanitization", (value) => {
  expect(cleanAttributionValue(value)).toBeUndefined();
});
test.each(["Campaign for Mum|120255369522820110", "Summer placement", "Ad campaign", "Ajude ❤️ ção|123", "Alice & Bob (2026)"])("normal name %s preserved", (value) => {
  expect(cleanAttributionValue(value)).toBe(value);
});

test("SSR does not read storage or share browser state", async () => {
  vi.stubGlobal("localStorage", { getItem: () => { throw new Error("SSR must not read"); } });
  vi.stubGlobal("window", undefined);
  const at = await import("@/lib/attribution");
  at.captureAttribution();
  expect(at.getAttribution()).toEqual({});
  browser("?utm_campaign=VisitorA");
  expect(at.getAttribution().utm_campaign).toBe("VisitorA");
  browser(""); // a separate browser window, not server module memory
  expect(at.getAttribution().utm_campaign).toBeUndefined();
});

test("donate removal and router roundtrip preserve exact long numeric IDs, query and hash; reload query recaptures", async () => {
  const click = "Iw" + "a".repeat(199);
  const query = "?donate=1&utm_id=120255369522820119&utm_campaign=Name%7C120255369522820119&fbclid=" + click + "&other=keep";
  const parsed = parseAttributionSearch(query);
  expect(parsed.utm_id).toBe("120255369522820119");
  const roundtrip = new URLSearchParams(stringifyAttributionSearch(parsed));
  expect(roundtrip.get("utm_id")).toBe("120255369522820119");
  expect(roundtrip.get("fbclid")).toBe(click);
  const result = withoutDonate({ pathname: "/campaigns/x", search: query, hash: "#story" });
  const url = new URL(result, "https://www.heartunitedfoundation.org");
  expect(url.searchParams.has("donate")).toBe(false);
  expect(url.searchParams.get("other")).toBe("keep");
  expect(url.searchParams.get("fbclid")).toBe(click);
  expect(url.hash).toBe("#story");
  browser(url.search);
  const at = await import("@/lib/attribution");
  expect(at.getAttribution().utm_campaign).toBe("Name|120255369522820119");
  browser(url.search); // reload with no usable storage
  expect(at.getAttribution().utm_id).toBe("120255369522820119");
});

test("raw/cache lengths stay capped at 200, fbc is opaque whole up to 500; no URL/PII storage", async () => {
  const b = browser("?utm_source=" + "a".repeat(250) + "&fbc=" + "b".repeat(500) + "&email=private&landing_page=https://private.example", "ok");
  const at = await import("@/lib/attribution");
  const value = at.getAttribution();
  expect(value.utm_source).toBe("a".repeat(200));
  expect(value.fbc).toBe("b".repeat(500));
  const stored = b.data.get("hu_first_touch_v1");
  expect(stored).not.toContain("private");
  b.location.search = "?fbc=" + "b".repeat(501);
  expect(at.getAttribution().fbc).toBeUndefined();
});