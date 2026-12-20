import { createFileRoute } from "@tanstack/react-router";

import { requestOrigin } from "@/lib/catalog.server";

// Dynamic so the Sitemap line carries the real origin (no domain is fixed yet).
export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          [
            "User-agent: *",
            "Allow: /",
            "Disallow: /cart",
            "Disallow: /auth",
            "Disallow: /reset-password",
            "Disallow: /account",
            "Disallow: /library",
            "",
            `Sitemap: ${requestOrigin()}/sitemap.xml`,
            "",
          ].join("\n"),
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        ),
    },
  },
});
