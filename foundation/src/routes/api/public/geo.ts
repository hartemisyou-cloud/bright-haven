import { createFileRoute } from "@tanstack/react-router";
import { COUNTRY_TO_LANG, isSupported } from "@/i18n/languages";

export const Route = createFileRoute("/api/public/geo")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const h = request.headers;
        const country =
          h.get("cf-ipcountry") ||
          h.get("x-vercel-ip-country") ||
          h.get("x-country-code") ||
          null;

        let language = country ? COUNTRY_TO_LANG[country.toUpperCase()] : undefined;

        if (!language) {
          const accept = h.get("accept-language") || "";
          const primary = accept.split(",")[0]?.split("-")[0]?.toLowerCase();
          if (isSupported(primary)) language = primary;
        }

        return Response.json(
          { country: country?.toUpperCase() ?? null, language: language ?? "en" },
          { headers: { "cache-control": "no-store" } },
        );
      },
    },
  },
});
