import { createFileRoute } from "@tanstack/react-router";

import { startCampaignCheckout } from "@/lib/campaign-checkout.server";
import { CAMPAIGN_BODY_LIMIT, centralCheckoutStartSchema } from "@/lib/campaign-rules";

// Foundation POSTs here to open a hosted Stripe session that looks like a plain
// Bright Haven Books eBook purchase. Long UTM strings are preserved in the
// strict schema; anything over the body limit is rejected before parsing.
export const Route = createFileRoute("/api/public/checkout/start")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const length = Number(request.headers.get("content-length") ?? 0);
        if (Number.isFinite(length) && length > CAMPAIGN_BODY_LIMIT) {
          return Response.json({ error: "payload_too_large" }, { status: 413 });
        }
        let raw: unknown;
        try {
          const text = await request.text();
          if (new TextEncoder().encode(text).length > CAMPAIGN_BODY_LIMIT) {
            return Response.json({ error: "payload_too_large" }, { status: 413 });
          }
          raw = JSON.parse(text);
        } catch {
          return Response.json({ error: "invalid_json" }, { status: 400 });
        }
        const parsed = centralCheckoutStartSchema.safeParse(raw);
        if (!parsed.success) {
          return Response.json({ error: "invalid_payload" }, { status: 400 });
        }
        const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
        const clientIp = forwarded || request.headers.get("x-real-ip") || null;
        try {
          const result = await startCampaignCheckout(parsed.data, {
            authorization: request.headers.get("authorization"),
            clientIp,
            clientUserAgent: request.headers.get("user-agent"),
          });
          return Response.json(result.body, { status: result.status });
        } catch {
          return Response.json({ error: "checkout_creation_failed" }, { status: 502 });
        }
      },
    },
  },
});
