import { describe, expect, it } from "vitest";

import { buildCheckout, checkBuyer, type AssetInfo, type CheckoutProduct } from "@/lib/checkout-rules";

const book = (n: number, price = 2000, over: Partial<CheckoutProduct> = {}): CheckoutProduct => ({
  sku: `RF-${String(n).padStart(3, "0")}`,
  kind: "book",
  title: `Book ${n}`,
  priceCents: price,
  published: true,
  salesEnabled: true,
  ...over,
});
const kit = (n: number, price: number, over: Partial<CheckoutProduct> = {}): CheckoutProduct => ({
  sku: `RF-K0${n}`,
  kind: "kit",
  title: `Kit ${n}`,
  priceCents: price,
  published: true,
  salesEnabled: true,
  ...over,
});
const products = [book(1), book(3, 5000), book(4, 10000), book(5, 15000), book(23, 15000), book(20, 3000), book(22, 10000), kit(1, 25000), kit(3, 25000)];
const kitMembers = { "RF-K01": ["RF-003", "RF-004", "RF-005"], "RF-K03": ["RF-020", "RF-022", "RF-023"] };
const assets: AssetInfo[] = products
  .filter((p) => p.kind === "book")
  .flatMap((p) => ["pdf", "epub"].map((format) => ({ sku: p.sku, format, sha256: "x", bytes: 10 })));
const run = (skus: string[], over: Partial<Parameters<typeof buildCheckout>[0]> = {}) =>
  buildCheckout({ skus, products, kitMembers, assets, ownedSkus: [], ...over });
const codes = (r: ReturnType<typeof run>) => r.errors.map((e) => e.code);

describe("checkout validation", () => {
  it("prices the bag from the catalogue and lists every member file of a kit", () => {
    const r = run(["RF-001", "RF-K01"]);
    expect(r.errors).toEqual([]);
    expect(r.totalCents).toBe(27000);
    expect(r.lines[1]?.licensedSkus).toEqual(["RF-003", "RF-004", "RF-005"]);
    expect(r.lines[1]?.files).toHaveLength(6);
  });

  it("refuses an empty bag, malformed SKUs and duplicates", () => {
    expect(codes(run([]))).toEqual(["empty"]);
    expect(codes(run(["RF-001; drop"]))).toEqual(["invalid_sku"]);
    expect(codes(run(["RF-001", "RF-001"]))).toContain("duplicate");
  });

  it("refuses titles whose sales are disabled or that are unpublished", () => {
    expect(codes(run(["RF-001"], { products: [book(1, 2000, { salesEnabled: false })] }))).toEqual(["not_on_sale"]);
    expect(codes(run(["RF-001"], { products: [book(1, 2000, { published: false })] }))).toEqual(["unknown"]);
    expect(codes(run(["RF-099"]))).toEqual(["unknown"]);
  });

  it("refuses a book together with a kit that contains it, and two kits sharing a book", () => {
    expect(codes(run(["RF-003", "RF-K01"]))).toEqual(["overlap"]);
    const shared = { ...kitMembers, "RF-K01": ["RF-003", "RF-004", "RF-023"] };
    expect(codes(run(["RF-K01", "RF-K03"], { kitMembers: shared }))).toEqual(["overlap"]);
  });

  it("refuses a title, or a kit containing a title, that is already owned", () => {
    expect(codes(run(["RF-001"], { ownedSkus: ["RF-001"] }))).toEqual(["already_owned"]);
    expect(codes(run(["RF-K01"], { ownedSkus: ["RF-004"] }))).toEqual(["already_owned"]);
  });

  it("refuses anything whose private files are not all present", () => {
    const withoutEpub = assets.filter((a) => !(a.sku === "RF-004" && a.format === "epub"));
    expect(codes(run(["RF-K01"], { assets: withoutEpub }))).toEqual(["files_missing"]);
    const empty = assets.map((a) => (a.sku === "RF-001" ? { ...a, bytes: 0 } : a));
    expect(codes(run(["RF-001"], { assets: empty }))).toEqual(["files_missing"]);
  });

  it("refuses a kit with a missing member", () => {
    expect(codes(run(["RF-K01"], { kitMembers: { "RF-K01": ["RF-003", "RF-099"] } }))).toEqual(["kit_incomplete"]);
  });
});

describe("buyer checks", () => {
  const ok = { country: "US", eligibleCountries: ["US", "GB"], consentImmediate: true, consentAcknowledgement: true };
  const buyer = (over: Partial<typeof ok>) => checkBuyer({ ...ok, ...over }).map((e) => e.code);

  it("accepts an eligible country with both confirmations", () => {
    expect(buyer({})).toEqual([]);
  });

  it("requires a country from the configured list, which is empty by default", () => {
    expect(buyer({ country: "" })).toEqual(["country_required"]);
    expect(buyer({ country: "FR" })).toEqual(["country_not_eligible"]);
    expect(buyer({ eligibleCountries: [] })).toEqual(["country_not_eligible"]);
  });

  it("always blocks Brazil, even if someone put it on the list", () => {
    expect(buyer({ country: "BR", eligibleCountries: ["BR", "US"] })).toEqual(["country_blocked"]);
    expect(buyer({ country: "br" })).toEqual(["country_blocked"]);
  });

  it("requires both confirmations, each on its own", () => {
    expect(buyer({ consentImmediate: false })).toEqual(["consent_required"]);
    expect(buyer({ consentAcknowledgement: false })).toEqual(["consent_required"]);
  });
});
