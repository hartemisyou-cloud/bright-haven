import { createFileRoute } from "@tanstack/react-router";

import { serveDownload } from "@/lib/downloads.server";

// A private, single-use link made for a signed-in customer by createDownloadLink. The licence
// and the payment are checked again here before any bytes are sent.
export const Route = createFileRoute("/api/downloads/$token")({
  server: {
    handlers: {
      GET: async ({ params, request }) => serveDownload(params.token, request),
    },
  },
});
