import { createFileRoute } from "@tanstack/react-router";

import { paymentConfig } from "@/lib/config.server";
import { eventLog, noteDispute, reconcile, resolveOrderId } from "@/lib/orders.server";
import { handleStripeWebhook } from "@/lib/webhook";

// Stripe calls this URL. The signature is checked over the raw body before anything else.
export const Route = createFileRoute("/api/public/stripe/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawBody = await request.text();
        const cfg = paymentConfig();
        // Without a usable test key nothing can be verified against Stripe, so refuse early.
        if (!cfg.secretKey || !cfg.webhookSecret) {
          return new Response("Payments are not configured", { status: 503 });
        }
        const result = await handleStripeWebhook(rawBody, request.headers.get("stripe-signature"), {
          webhookSecret: cfg.webhookSecret,
          log: eventLog,
          resolveOrderId,
          reconcile,
          noteDispute,
        });
        return new Response(result.body, { status: result.status, headers: { "Content-Type": "text/plain" } });
      },
    },
  },
});
