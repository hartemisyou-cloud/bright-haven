import { createFileRoute } from "@tanstack/react-router";

import { campaignPayBridge } from "@/lib/campaign-checkout.server";

// Receipt bridge: re-reads the open Stripe session for this token and sends
// the visitor straight to the official checkout.stripe.com URL.
export const Route = createFileRoute("/checkout/receipt/$token")({
  server: {
    handlers: {
      GET: async ({ params }) => campaignPayBridge(params.token),
    },
  },
});
