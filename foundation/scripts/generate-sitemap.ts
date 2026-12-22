import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { campaigns, blogPosts } from "../src/data/mockData";
import { brand } from "../src/config/brand";

// SITE_URL is an optional override, but the sitemap may only ever point at the
// canonical Bright Haven Foundation origin. Any other origin, protocol, credentials,
// query or path is rejected with a clear error (no secret values echoed).
function resolveBaseUrl(): string {
  const raw = process.env.SITE_URL;
  if (!raw) return brand.domain;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("SITE_URL is not a valid absolute URL; expected https://www.brighthavenfoundation.org");
  }
  const host = url.hostname.toLowerCase();
  const canonical = host === "www.brighthavenfoundation.org" || host === "brighthavenfoundation.org";
  if (
    url.protocol !== "https:" ||
    !canonical ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash ||
    (url.pathname !== "" && url.pathname !== "/")
  ) {
    throw new Error(
      "SITE_URL must be the canonical Bright Haven Foundation origin (https://www.brighthavenfoundation.org); other origins, protocols, credentials, ports, paths or queries are not allowed",
    );
  }
  return brand.domain;
}

const BASE_URL = resolveBaseUrl();

interface SitemapEntry {
  path: string;
  changefreq?: "weekly" | "daily" | "monthly";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/campaigns", changefreq: "daily", priority: "0.9" },
  { path: "/causes", changefreq: "weekly", priority: "0.8" },
  { path: "/most-loved", changefreq: "weekly", priority: "0.7" },
  { path: "/events", changefreq: "weekly", priority: "0.7" },
  { path: "/blog", changefreq: "weekly", priority: "0.7" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/help-center", changefreq: "monthly", priority: "0.5" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/start/yourself", changefreq: "monthly", priority: "0.6" },
  { path: "/start/family", changefreq: "monthly", priority: "0.6" },
  { path: "/start/business", changefreq: "monthly", priority: "0.6" },
  { path: "/privacy", changefreq: "monthly", priority: "0.3" },
  { path: "/terms", changefreq: "monthly", priority: "0.3" },
  { path: "/refund-policy", changefreq: "monthly", priority: "0.3" },
  ...campaigns.map((c) => ({ path: `/campaigns/${c.id}`, changefreq: "weekly" as const, priority: "0.7" })),
  ...blogPosts.map((p) => ({ path: `/blog/${p.slug}`, changefreq: "monthly" as const, priority: "0.6" })),
];

const urls = entries.map((e) =>
  [
    `  <url>`,
    `    <loc>${BASE_URL}${e.path}</loc>`,
    e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
    e.priority ? `    <priority>${e.priority}</priority>` : null,
    `  </url>`,
  ]
    .filter(Boolean)
    .join("\n"),
);

const xml = [
  `<?xml version="1.0" encoding="UTF-8"?>`,
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
  ...urls,
  `</urlset>`,
].join("\n");

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, "..", "public", "sitemap.xml");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, xml, "utf8");
console.log(`Wrote ${entries.length} URLs to ${outPath}`);
