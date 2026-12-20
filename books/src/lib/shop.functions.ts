import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { previewCheckout, startCheckout } from "./checkout.server";
import { paymentConfig } from "./config.server";
import { createDownloadLink } from "./downloads.server";
import { reconcile } from "./orders.server";

const skus = z.array(z.string().max(12)).max(60);

export const getCheckoutPreview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ skus }).parse(d))
  .handler(async ({ data, context }) => previewCheckout(context.userId, data.skus));

export const beginCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        skus,
        country: z.string().max(2),
        consentImmediate: z.boolean(),
        consentAcknowledgement: z.boolean(),
        idempotencyKey: z.string().uuid(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    // The buyer is the signed-in user; the id and email never come from the request body.
    const email = (context.claims as Record<string, unknown>)["email"];
    return startCheckout(context.userId, typeof email === "string" ? email : null, data);
  });

export const requestDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ sku: z.string().regex(/^RF-\d{3}$/), format: z.enum(["pdf", "epub"]) }).parse(d))
  .handler(async ({ data, context }) => createDownloadLink(context.userId, data.sku, data.format));

/** Lets a customer ask for their own order to be checked against Stripe again. */
export const refreshOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ orderNumber: z.string().regex(/^RFO-[A-Z0-9]{10}$/) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: order } = await context.supabase
      .from("orders")
      .select("id,status,stripe_session_id")
      .eq("order_number", data.orderNumber)
      .maybeSingle();
    if (!order) return { found: false as const };
    if (!order.stripe_session_id || !paymentConfig().secretKey) return { found: true as const, checked: false };
    try {
      await reconcile(order.id);
      return { found: true as const, checked: true };
    } catch (e) {
      console.error(`[order] refresh failed: ${e instanceof Error ? e.message : "unknown"}`);
      return { found: true as const, checked: false };
    }
  });
