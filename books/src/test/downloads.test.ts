import { webcrypto } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({
  owner: "owner", caller: "owner", validSession: true, claimed: false, expired: false,
  status: "paid", revoked: false, record: true, recordError: false, events: 0,
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    auth: { getClaims: async () => fixture.validSession ? { data: { claims: { sub: fixture.caller } }, error: null } : { data: null, error: new Error("invalid") } },
    from: (table: string) => {
      const filters: Record<string, unknown> = {};
      const query = {
        update: () => query,
        eq: (key: string, value: unknown) => { filters[key] = value; return query; },
        is: () => query,
        gt: () => query,
        select: () => query,
        maybeSingle: async () => ({ data: table === "library_items"
          ? { order_id: "order", order_item_id: "item", revoked_at: fixture.revoked ? "now" : null }
          : table === "orders" ? { id: "order", user_id: fixture.owner, status: fixture.status }
          : table === "order_items" ? { refunded_at: null } : { slug: "fixture" }, error: null }),
        then: (resolve: (v: unknown) => void) => {
          const allowed = table === "download_tokens" && filters["user_id"] === fixture.owner && !fixture.claimed && !fixture.expired;
          if (allowed) fixture.claimed = true;
          resolve({ data: allowed ? [{ user_id: fixture.owner, sku: "RF-001", format: "pdf" }] : [], error: null });
        },
      };
      return query;
    },
    rpc: async (name: string) => {
      if (name === "get_book_asset") return { data: [{ payload_b64: btoa("%PDF-1.7\nIsolated test fixture\n%%EOF") }], error: null };
      if (fixture.recordError) return { data: null, error: new Error("record unavailable") };
      if (fixture.record) fixture.events++;
      return { data: fixture.record, error: null };
    },
  },
}));

import { serveDownload } from "@/lib/downloads.server";
const token = "a".repeat(64);
const request = (auth = true) => new Request("https://example.invalid/api/downloads/" + token, { headers: auth ? { Authorization: "Bearer isolated-fixture" } : {} });

beforeEach(() => { vi.stubGlobal("crypto", webcrypto); Object.assign(fixture, { owner: "owner", caller: "owner", validSession: true, claimed: false, expired: false, status: "paid", revoked: false, record: true, recordError: false, events: 0 }); });

describe("private authenticated downloads with isolated fixtures", () => {
  it("refuses a copied link without a session before claiming it", async () => {
    expect((await serveDownload(token, request(false))).status).toBe(401);
    expect(fixture.claimed).toBe(false);
  });
  it("refuses an invalid session", async () => {
    fixture.validSession = false;
    expect((await serveDownload(token, request())).status).toBe(401);
    expect(fixture.claimed).toBe(false);
  });
  it("does not let another user claim the owner's link", async () => {
    fixture.caller = "other";
    expect((await serveDownload(token, request())).status).toBe(410);
    expect(fixture.claimed).toBe(false);
  });
  it("refuses expired links", async () => {
    fixture.expired = true;
    expect((await serveDownload(token, request())).status).toBe(410);
    expect(fixture.events).toBe(0);
  });
  it("sends a private attachment to its owner once and records it once", async () => {
    const response = await serveDownload(token, request());
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="fixture.pdf"');
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.text()).toContain("%PDF-1.7");
    expect((await serveDownload(token, request())).status).toBe(410);
    expect(fixture.events).toBe(1);
  });
  it.each(["pending", "refunded", "failed"])("refuses a %s order", async (status) => {
    fixture.status = status;
    expect((await serveDownload(token, request())).status).toBe(403);
    expect(fixture.events).toBe(0);
  });
  it("refuses a revoked licence", async () => {
    fixture.revoked = true;
    expect((await serveDownload(token, request())).status).toBe(403);
    expect(fixture.events).toBe(0);
  });
  it("does not send a file if entitlement was lost just before recording", async () => {
    fixture.record = false;
    expect((await serveDownload(token, request())).status).toBe(403);
    expect(fixture.events).toBe(0);
  });
  it("does not send a file if recording fails", async () => {
    fixture.recordError = true;
    expect((await serveDownload(token, request())).status).toBe(500);
    expect(fixture.events).toBe(0);
  });
});
