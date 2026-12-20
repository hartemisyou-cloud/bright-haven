import { createClient } from "@supabase/supabase-js";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import type { Catalog, CatalogProduct, ProductDetail } from "./catalog";

// Public catalogue reads: publishable key + the anon SELECT policy on published products.
export function publicSupabase() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export function requestOrigin(): string {
  const req = getRequest();
  const url = new URL(req.url);
  const sandboxHost = url.hostname === "localhost" ? req.headers.get("x-forwarded-host") : null;
  return sandboxHost ? `https://${sandboxHost}` : url.origin;
}

const text = z
  .unknown()
  .transform((v) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null));

const listRow = z.object({
  sku: z.string(),
  kind: z.enum(["book", "kit"]),
  title: z.string(),
  slug: z.string(),
  category: z.string(),
  position: z.number(),
  price_cents: z.number(),
  sales_enabled: z.boolean(),
  has_front: z.boolean(),
  has_back: z.boolean(),
  cover_rev: z.string(),
  subtitle: text,
  synopsis: text,
});

// Covers are never inlined in page data (they may be multi-megabyte data: URIs); the list
// only carries a small versioned URL to the cover route.
const LIST_COLUMNS: string =
  "sku,kind,title,slug,category,position,price_cents,sales_enabled,has_front,has_back,cover_rev," +
  "subtitle:editorial->>subtitle,synopsis:editorial->>synopsis";

export function coverUrl(sku: string, side: "front" | "back", rev: string): string {
  return `/api/public/covers/${encodeURIComponent(sku)}/${side}?v=${rev.slice(0, 12)}`;
}

export async function fetchCatalog(): Promise<Catalog> {
  const supabase = publicSupabase();
  const [products, kitItems] = await Promise.all([
    supabase.from("products").select(LIST_COLUMNS).eq("published", true).order("position"),
    supabase.from("kit_items").select("kit_sku,book_sku,position").order("position"),
  ]);
  if (products.error) throw new Error("Could not load the catalogue");
  if (kitItems.error) throw new Error("Could not load the catalogue");

  const rows = z.array(listRow).parse(products.data);
  const published = new Set(rows.map((r) => r.sku));
  const list: CatalogProduct[] = rows.map((r) => ({
    sku: r.sku,
    kind: r.kind,
    title: r.title,
    slug: r.slug,
    category: r.category,
    position: r.position,
    priceCents: r.price_cents,
    salesEnabled: r.sales_enabled,
    subtitle: r.subtitle,
    synopsis: r.synopsis,
    frontUrl: r.has_front ? coverUrl(r.sku, "front", r.cover_rev) : null,
    backUrl: r.has_back ? coverUrl(r.sku, "back", r.cover_rev) : null,
    memberSkus: kitItems.data
      .filter((k) => k.kit_sku === r.sku && published.has(k.book_sku))
      .map((k) => k.book_sku),
  }));
  return { origin: requestOrigin(), products: list };
}

const DETAIL_COLUMNS: string =
  "sku,description:editorial->>description,excerpt:editorial->>excerpt,toc:editorial->toc,pages:editorial->pages";

const detailRow = z.object({
  sku: z.string(),
  description: text,
  excerpt: text,
  toc: z.unknown(),
  pages: z.unknown(),
});

export async function fetchProductDetail(slug: string): Promise<ProductDetail | null> {
  const { data, error } = await publicSupabase()
    .from("products")
    .select(DETAIL_COLUMNS)
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Could not load this title");
  if (!data) return null;
  const row = detailRow.parse(data);
  const toc = Array.isArray(row.toc)
    ? row.toc.flatMap((t) => (typeof t === "string" && t.trim() !== "" ? [t.trim()] : []))
    : [];
  const pagesNumber = typeof row.pages === "number" ? row.pages : Number.NaN;
  return {
    sku: row.sku,
    description: row.description,
    excerpt: row.excerpt,
    toc,
    pages: Number.isInteger(pagesNumber) && pagesNumber > 0 ? pagesNumber : null,
  };
}

export async function fetchCoverSource(sku: string, side: "front" | "back") {
  const column: string = `rev:cover_rev,src:editorial->>${side}`;
  const { data, error } = await publicSupabase()
    .from("products")
    .select(column)
    .eq("published", true)
    .eq("sku", sku)
    .maybeSingle();
  if (error || !data) return null;
  const row = z.object({ rev: z.string(), src: text }).parse(data);
  return row.src ? { rev: row.rev, src: row.src } : null;
}
