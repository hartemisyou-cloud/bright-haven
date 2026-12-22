import { describe, expect, it } from "vitest";

import {
  hasUnknownHubField,
  hubAttributionBodySchema,
  hubCampaignRecord,
  verifyHubSignature,
} from "@/lib/hub-attribution.server";

const SECRET = "test-hub-secret-0123456789abcdef";
const NOW_S = 1_700_000_000;
const NOW_MS = NOW_S * 1000;

async function sign(secret: string, ts: number, rawBody: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${ts}.${rawBody}`));
  return `v1=${Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

const goodBody = {
  order_id: "ord_0123456789abcdef0123456789abcdef",
  alias: "vets-for-vets_0123456789abcdef0123456789abcdef",
  amount: 3000,
  currency: "usd",
  utm_campaign: "spring-launch",
  client_ip_address: "203.0.113.10",
  client_user_agent: "Mozilla/5.0",
  landing_page: "https://brighthavenfoundation.org/campaigns/spring-launch",
};

describe("verifyHubSignature", () => {
  it("accepts a valid signature", async () => {
    const raw = JSON.stringify(goodBody);
    const sig = await sign(SECRET, NOW_S, raw);
    await expect(verifyHubSignature(raw, String(NOW_S), sig, SECRET, NOW_MS)).resolves.toEqual({ ok: true });
  });

  it("rejects a tampered body and a wrong secret", async () => {
    const raw = JSON.stringify(goodBody);
    const sig = await sign(SECRET, NOW_S, raw);
    await expect(verifyHubSignature(JSON.stringify({ ...goodBody, amount: 9999 }), String(NOW_S), sig, SECRET, NOW_MS)).resolves.toEqual({
      ok: false,
      reason: "mismatch",
    });
    await expect(verifyHubSignature(raw, String(NOW_S), sig, "wrong-secret-0123456789abcdef", NOW_MS)).resolves.toEqual({
      ok: false,
      reason: "mismatch",
    });
  });

  it("rejects stale timestamps and missing/malformed headers", async () => {
    const raw = JSON.stringify(goodBody);
    const staleSig = await sign(SECRET, NOW_S - 400, raw);
    await expect(verifyHubSignature(raw, String(NOW_S - 400), staleSig, SECRET, NOW_MS)).resolves.toEqual({ ok: false, reason: "stale" });
    await expect(verifyHubSignature(raw, null, null, SECRET, NOW_MS)).resolves.toEqual({ ok: false, reason: "missing" });
    await expect(verifyHubSignature(raw, "not-a-ts", "v1=xyz", SECRET, NOW_MS)).resolves.toEqual({ ok: false, reason: "malformed" });
  });
});

describe("hubAttributionBodySchema", () => {
  it("accepts core + optional context, including null utm_campaign", () => {
    expect(hubAttributionBodySchema.safeParse(goodBody).success).toBe(true);
    expect(hubAttributionBodySchema.safeParse({ ...goodBody, utm_campaign: null }).success).toBe(true);
    expect(hubAttributionBodySchema.safeParse({ order_id: "x", alias: "vets-for-vets", amount: 2000, currency: "usd", utm_campaign: null }).success).toBe(true);
  });

  it("rejects non-alias, low amount and non-usd currency", () => {
    expect(hubAttributionBodySchema.safeParse({ ...goodBody, alias: "jaterria" }).success).toBe(false);
    expect(hubAttributionBodySchema.safeParse({ ...goodBody, amount: 1999 }).success).toBe(false);
    expect(hubAttributionBodySchema.safeParse({ ...goodBody, currency: "eur" }).success).toBe(false);
  });

  it("flags unknown fields for the legacy fallback", () => {
    expect(hasUnknownHubField({ ...goodBody, donation_name: "x" })).toBe(true);
    expect(hasUnknownHubField(goodBody)).toBe(false);
    expect(hasUnknownHubField(null)).toBe(false);
  });

  it("stores only the opaque alias", () => {
    const parsed = hubAttributionBodySchema.parse(goodBody);
    expect(hubCampaignRecord(parsed)).toEqual({
      slug: "vets-for-vets-0123456789abcdef0123456789abcdef",
      title: "vets-for-vets_0123456789abcdef0123456789abcdef",
    });
  });
});
