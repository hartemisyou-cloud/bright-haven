import { describe, expect, test } from "vitest";
import { migrateKey } from "@/lib/storage-migrate";
import { brand } from "@/config/brand";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

function mem(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    dump: () => Object.fromEntries(m),
  };
}

describe("legacy storage key migration", () => {
  test("moves old value unchanged and removes old key", () => {
    const s = mem({ fh_csid: '{"id":"csid_abc","createdAt":1,"lastActivity":2}' });
    migrateKey(s, "fh_csid", "hu_csid");
    expect(s.dump()).toEqual({ hu_csid: '{"id":"csid_abc","createdAt":1,"lastActivity":2}' });
  });
  test("never overwrites an existing new value", () => {
    const s = mem({ "fh-lang": "es", "hu-lang": "fr" });
    migrateKey(s, "fh-lang", "hu-lang");
    expect(s.dump()).toEqual({ "hu-lang": "fr" });
  });
  test("no-op when nothing stored; tolerates throwing storage", () => {
    const s = mem();
    migrateKey(s, "fh_tab_id", "hu_tab_id");
    expect(s.dump()).toEqual({});
    const broken = { getItem: () => { throw new Error("denied"); }, setItem() {}, removeItem() {} };
    expect(() => migrateKey(broken, "a", "b")).not.toThrow();
    expect(() => migrateKey(undefined, "a", "b")).not.toThrow();
  });
});

describe("canonical domain", () => {
  test("brand.domain is the Bright Haven www origin", () => {
    expect(brand.domain).toBe("https://www.brighthavenfoundation.org");
  });
  test("sitemap uses absolute Bright Haven URLs only", () => {
    const xml = readFileSync("public/sitemap.xml", "utf8");
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(50);
    for (const l of locs) expect(l.startsWith("https://www.brighthavenfoundation.org/")).toBe(true);
    expect(xml).not.toMatch(/freehearts/i);
  });
  test("robots points at the sitemap", () => {
    expect(readFileSync("public/robots.txt", "utf8")).toContain("Sitemap: https://www.brighthavenfoundation.org/sitemap.xml");
  });
});

describe("sitemap generator SITE_URL guard", () => {
  const runGenerator = (siteUrl: string) =>
    spawnSync("bun", ["run", "scripts/generate-sitemap.ts"], {
      env: { ...process.env, SITE_URL: siteUrl },
      encoding: "utf8",
    });

  test("rejects a legacy domain without touching the sitemap", () => {
    const before = readFileSync("public/sitemap.xml", "utf8");
    const r = runGenerator("https://freeheartsfoundation.org");
    expect(r.status).not.toBe(0);
    expect(r.stderr).toMatch(/canonical Bright Haven Foundation origin/);
    expect(r.stderr).not.toMatch(/freeheartsfoundation\.org/);
    expect(readFileSync("public/sitemap.xml", "utf8")).toBe(before);
  });

  test("rejects non-https, credentials, port, path and query", () => {
    for (const bad of [
      "http://www.brighthavenfoundation.org",
      "https://user:pass@www.brighthavenfoundation.org",
      "https://www.brighthavenfoundation.org:8443",
      "https://www.brighthavenfoundation.org/sub",
      "https://www.brighthavenfoundation.org/?x=1",
      "https://evil.com",
      "not-a-url",
    ]) {
      expect(runGenerator(bad).status, bad).not.toBe(0);
    }
  });

  test("accepts the apex and normalizes it to the www canonical origin", () => {
    const r = runGenerator("https://brighthavenfoundation.org/");
    expect(r.status, r.stderr).toBe(0);
    const xml = readFileSync("public/sitemap.xml", "utf8");
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(50);
    for (const l of locs) expect(l.startsWith("https://www.brighthavenfoundation.org/")).toBe(true);
  });
});
