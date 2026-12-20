// Client-safe catalogue types, constants and pure rules (formatting, filtering, sorting).

export type ProductKind = "book" | "kit";

export type CatalogProduct = {
  sku: string;
  kind: ProductKind;
  title: string;
  slug: string;
  category: string;
  position: number;
  priceCents: number;
  salesEnabled: boolean;
  subtitle: string | null;
  synopsis: string | null;
  frontUrl: string | null;
  backUrl: string | null;
  /** Book SKUs a kit contains, in order; empty for books. */
  memberSkus: string[];
};

export type ProductDetail = {
  sku: string;
  description: string | null;
  excerpt: string | null;
  toc: string[];
  pages: number | null;
};

export type Catalog = { origin: string; products: CatalogProduct[] };

export const SUBJECTS = [
  { key: "mystery", label: "Mystery & Deduction", line: "Ledgers, alibis and last cases." },
  { key: "business", label: "Business & Numbers", line: "Markets, auctions and working sums." },
  { key: "travel", label: "Travel & Maps", line: "Trams, timetables and missing mileposts." },
  { key: "fiction", label: "Fiction & Writing", line: "Scenes, letters and the craft of suspense." },
  { key: "patterns", label: "Patterns & Codes", line: "Squares, ciphers and folded horizons." },
] as const;

export type Subject = { key: string; label: string; line: string; position?: number; visible?: boolean };

export type SubjectKey = (typeof SUBJECTS)[number]["key"];

/** Every price in the catalogue, in cents. */
export const PRICE_POINTS = [2000, 3000, 5000, 10000, 15000, 25000, 50000] as const;

export const ACTIVITIES_PER_WORKBOOK = 120;
export const FORMATS = ["PDF", "EPUB"] as const;

export const SORTS = [
  { key: "catalogue", label: "Catalogue order" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "title", label: "Title A–Z" },
] as const;

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function toneFor(category: string): string {
  return SUBJECTS.find((s) => s.label === category)?.key ?? "collections";
}

export function subjectLabel(key: string, subjects: readonly Subject[] = SUBJECTS): string | undefined {
  return subjects.find((s) => s.key === key)?.label;
}

export function membersOf(kit: CatalogProduct, all: CatalogProduct[]): CatalogProduct[] {
  return kit.memberSkus.flatMap((sku) => {
    const book = all.find((p) => p.sku === sku);
    return book ? [book] : [];
  });
}

export function kitsContaining(sku: string, all: CatalogProduct[]): CatalogProduct[] {
  return all.filter((p) => p.kind === "kit" && p.memberSkus.includes(sku));
}

export type CatalogFilters = {
  q: string;
  subjects: string[];
  type: string;
  /** Selected prices in cents. */
  prices: number[];
  /** "preview" = sales not yet open, "open" = on sale. */
  status: string;
  sort: string;
};

/** Filters are cumulative: a product must pass every active filter. */
export function filterCatalog(all: CatalogProduct[], f: CatalogFilters, subjects: readonly Subject[] = SUBJECTS): CatalogProduct[] {
  const q = f.q.trim().toLowerCase();
  const subjectLabels = f.subjects.flatMap((k) => subjectLabel(k, subjects) ?? []);
  const matched = all.filter((p) => {
    if (q && !p.title.toLowerCase().includes(q)) return false;
    if (f.type === "book" && p.kind !== "book") return false;
    if (f.type === "kit" && p.kind !== "kit") return false;
    if (subjectLabels.length > 0) {
      const categories =
        p.kind === "kit" ? membersOf(p, all).map((m) => m.category) : [p.category];
      if (!categories.some((c) => subjectLabels.includes(c))) return false;
    }
    if (f.prices.length > 0 && !f.prices.includes(p.priceCents)) return false;
    if (f.status === "preview" && p.salesEnabled) return false;
    if (f.status === "open" && !p.salesEnabled) return false;
    return true;
  });
  return sortCatalog(matched, f.sort);
}

export function sortCatalog(list: CatalogProduct[], sort: string): CatalogProduct[] {
  const byPosition = (a: CatalogProduct, b: CatalogProduct) => a.position - b.position;
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.priceCents - b.priceCents || byPosition(a, b));
    case "price-desc":
      return copy.sort((a, b) => b.priceCents - a.priceCents || byPosition(a, b));
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title, "en"));
    default:
      return copy.sort(byPosition);
  }
}

// Bag rules: one licence per title, so a SKU is in the bag once or not at all.
export function addSku(skus: readonly string[], sku: string): string[] {
  return skus.includes(sku) ? [...skus] : [...skus, sku];
}

export function removeSku(skus: readonly string[], sku: string): string[] {
  return skus.filter((s) => s !== sku);
}

export function bagTotalCents(skus: readonly string[], all: CatalogProduct[]): number {
  return skus.reduce((sum, sku) => sum + (all.find((p) => p.sku === sku)?.priceCents ?? 0), 0);
}

/** Fiction & Writing titles are writing workshops: review notes, no single solution. */
export function isWorkshop(p: CatalogProduct): boolean {
  return p.kind === "book" && p.category === "Fiction & Writing";
}
