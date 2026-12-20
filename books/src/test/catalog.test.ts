import { describe, expect, it } from "vitest";

import {
  addSku,
  bagTotalCents,
  filterCatalog,
  formatPrice,
  PRICE_POINTS,
  removeSku,
  type CatalogFilters,
  type CatalogProduct,
} from "@/lib/catalog";

function product(over: Partial<CatalogProduct> & Pick<CatalogProduct, "sku" | "title">): CatalogProduct {
  return {
    kind: "book",
    slug: over.sku.toLowerCase(),
    category: "Mystery & Deduction",
    position: 1,
    priceCents: 2000,
    salesEnabled: false,
    subtitle: null,
    synopsis: null,
    frontUrl: null,
    backUrl: null,
    memberSkus: [],
    ...over,
  };
}

const all: CatalogProduct[] = [
  product({ sku: "RF-001", title: "The Indigo Ledger", position: 1, priceCents: 2000 }),
  product({ sku: "RF-003", title: "Postmarked at Dusk", position: 3, priceCents: 5000 }),
  product({ sku: "RF-014", title: "Islands in Blue Ink", position: 14, priceCents: 3000, category: "Travel & Maps" }),
  product({ sku: "RF-K01", title: "The Case Desk", kind: "kit", position: 101, priceCents: 25000, category: "Collections", memberSkus: ["RF-003"] }),
];

const none: CatalogFilters = { q: "", subjects: [], type: "all", prices: [], status: "all", sort: "catalogue" };
const skus = (list: CatalogProduct[]) => list.map((p) => p.sku);

describe("prices", () => {
  it("shows whole-dollar USD prices as $xx.00", () => {
    expect(formatPrice(2000)).toBe("$20.00");
    expect(formatPrice(15000)).toBe("$150.00");
    expect(formatPrice(50000)).toBe("$500.00");
  });

  it("offers exactly the seven catalogue prices", () => {
    expect(PRICE_POINTS.map((c) => c / 100)).toEqual([20, 30, 50, 100, 150, 250, 500]);
  });
});

describe("catalogue filters", () => {
  it("returns everything in catalogue order with no filters", () => {
    expect(skus(filterCatalog(all, none))).toEqual(["RF-001", "RF-003", "RF-014", "RF-K01"]);
  });

  it("searches by title", () => {
    expect(skus(filterCatalog(all, { ...none, q: "ink" }))).toEqual(["RF-014"]);
  });

  it("combines filters cumulatively", () => {
    expect(skus(filterCatalog(all, { ...none, subjects: ["mystery"], type: "book" }))).toEqual(["RF-001", "RF-003"]);
    expect(skus(filterCatalog(all, { ...none, subjects: ["mystery"], type: "book", prices: [5000] }))).toEqual(["RF-003"]);
    expect(filterCatalog(all, { ...none, subjects: ["travel"], prices: [5000] })).toEqual([]);
  });

  it("keeps a kit under the subjects of the books it contains", () => {
    expect(skus(filterCatalog(all, { ...none, subjects: ["mystery"], type: "kit" }))).toEqual(["RF-K01"]);
    expect(filterCatalog(all, { ...none, subjects: ["travel"], type: "kit" })).toEqual([]);
  });

  it("filters by availability", () => {
    expect(filterCatalog(all, { ...none, status: "open" })).toEqual([]);
    expect(filterCatalog(all, { ...none, status: "preview" })).toHaveLength(4);
  });

  it("sorts by price", () => {
    expect(skus(filterCatalog(all, { ...none, sort: "price-desc" }))[0]).toBe("RF-K01");
    expect(skus(filterCatalog(all, { ...none, sort: "price-asc" }))).toEqual(["RF-001", "RF-014", "RF-003", "RF-K01"]);
  });
});

describe("bag", () => {
  it("holds each title once: one licence, no quantities", () => {
    expect(addSku(addSku([], "RF-001"), "RF-001")).toEqual(["RF-001"]);
  });

  it("adds and removes titles", () => {
    expect(removeSku(addSku(["RF-001"], "RF-K01"), "RF-001")).toEqual(["RF-K01"]);
  });

  it("totals the bag", () => {
    expect(bagTotalCents(["RF-001", "RF-K01"], all)).toBe(27000);
  });
});
