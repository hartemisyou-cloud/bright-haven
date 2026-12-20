import { createFileRoute } from "@tanstack/react-router";

import { fetchCatalog } from "@/lib/catalog.server";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { origin, products } = await fetchCatalog();
        const paths = ["/", "/books", "/collections", "/legal", "/contact", "/faq", "/about", "/withdraw", "/policies/terms-of-service", "/policies/terms-of-sale", "/policies/privacy", "/policies/refunds", "/policies/digital-delivery", "/policies/payment-security", "/policies/copyright-licensing", ...products.map((p) => `/books/${p.slug}`)];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
