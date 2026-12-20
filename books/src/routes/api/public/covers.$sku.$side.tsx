import { createFileRoute } from "@tanstack/react-router";

import { fetchCoverSource } from "@/lib/catalog.server";

// Serves a published product's cover from products.editorial.front/back. A data: URI is decoded
// to image bytes; a relative or https URL is redirected to. Only raster image types are served.
const DATA_URI = /^data:(image\/(?:png|jpeg|webp));base64,/;

export const Route = createFileRoute("/api/public/covers/$sku/$side")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const side = params.side;
        if (!/^RF-[K0-9][0-9]{2}$/.test(params.sku) || (side !== "front" && side !== "back")) {
          return new Response("Not found", { status: 404 });
        }
        const cover = await fetchCoverSource(params.sku, side);
        if (!cover) return new Response("Not found", { status: 404 });

        const url = new URL(request.url);
        const versioned = url.searchParams.get("v") === cover.rev.slice(0, 12);
        const cacheControl = versioned
          ? "public, max-age=31536000, immutable"
          : "public, max-age=300";

        const match = DATA_URI.exec(cover.src);
        if (match?.[1]) {
          let bytes: Uint8Array<ArrayBuffer>;
          try {
            const binary = atob(cover.src.slice(match[0].length).replace(/\s+/g, ""));
            bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          } catch {
            return new Response("Not found", { status: 404 });
          }
          return new Response(bytes, {
            headers: {
              "Content-Type": match[1],
              "Cache-Control": cacheControl,
              "X-Content-Type-Options": "nosniff",
            },
          });
        }

        if (cover.src.startsWith("data:")) return new Response("Not found", { status: 404 });
        let target: string;
        if (cover.src.startsWith("https://")) target = cover.src;
        else if (/^[a-z][a-z0-9+.-]*:/i.test(cover.src) || cover.src.startsWith("//")) {
          return new Response("Not found", { status: 404 });
        } else target = cover.src.startsWith("/") ? cover.src : `/${cover.src}`;
        return new Response(null, {
          status: 302,
          headers: { Location: target, "Cache-Control": "public, max-age=300" },
        });
      },
    },
  },
});
