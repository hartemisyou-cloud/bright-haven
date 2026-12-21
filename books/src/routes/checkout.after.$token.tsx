import { createFileRoute } from "@tanstack/react-router";

import { campaignAfterRedirect } from "@/lib/campaign-checkout.server";

// Stripe success/cancel landing. Success goes to the receipt bridge, cancel
// returns to the foundation. The token is an opaque public token, never a
// campaign name.
export const Route = createFileRoute("/checkout/after/$token")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const cancelled = new URL(request.url).searchParams.get("cancel") === "1";
        return campaignAfterRedirect(params.token, cancelled);
      },
    },
  },
});
