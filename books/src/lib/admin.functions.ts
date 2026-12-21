import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdmin } from "./admin-auth";
import * as admin from "./admin.server";

const uuid = z.string().uuid();
const sku = z.string().regex(/^RF-(K\d{2}|\d{3})$/);
const line = (max: number) => z.string().trim().max(max);

/** Tells the admin area whether the signed-in user holds the admin role. Grants nothing. */
export const getAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { admin: data === true };
  });

export const adminOverview = createServerFn({ method: "GET" }).middleware([requireAdmin]).handler(() => admin.overview());
export const adminProducts = createServerFn({ method: "GET" }).middleware([requireAdmin]).handler(() => admin.listProducts());
export const adminCustomers = createServerFn({ method: "GET" }).middleware([requireAdmin]).handler(() => admin.listCustomers());
export const adminDeliveries = createServerFn({ method: "GET" }).middleware([requireAdmin]).handler(() => admin.listDeliveries());
export const adminSupport = createServerFn({ method: "GET" }).middleware([requireAdmin]).handler(() => admin.listSupport());
export const adminPolicies = createServerFn({ method: "GET" }).middleware([requireAdmin]).handler(() => admin.listPolicies());
export const adminSystem = createServerFn({ method: "GET" }).middleware([requireAdmin]).handler(() => admin.listSystem());

export const adminSaveProduct = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) =>
    z
      .object({ sku, title: z.string().trim().min(2).max(120), category: line(60), priceCents: z.number().int(), published: z.boolean(), salesEnabled: z.boolean() })
      .parse(d),
  )
  .handler(({ data }) => admin.saveProduct(data));

export const adminCreateProduct = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) =>
    z.object({ kind: z.enum(["book", "kit"]), title: z.string().trim().min(2).max(120), category: line(60), priceCents: z.number().int() }).parse(d),
  )
  .handler(({ data }) => admin.createProduct(data));

export const adminSetKitMembers = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ kitSku: z.string().regex(/^RF-K\d{2}$/), members: z.array(z.string().regex(/^RF-\d{3}$/)).max(6) }).parse(d))
  .handler(({ data }) => admin.setKitMembers(data.kitSku, data.members));

export const adminReplaceAsset = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Expected a file upload");
    const file = d.get("file");
    const parsed = z.object({ sku: z.string().regex(/^RF-\d{3}$/), format: z.enum(["pdf", "epub"]) }).parse({ sku: d.get("sku"), format: d.get("format") });
    if (!(file instanceof File)) throw new Error("No file was sent");
    if (file.size > 30 * 1024 * 1024) throw new Error("The file is larger than 30 MB.");
    return { ...parsed, file };
  })
  .handler(async ({ data }) => admin.replaceAsset(data.sku, data.format, new Uint8Array(await data.file.arrayBuffer())));

export const adminOrders = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ search: line(120) }).parse(d))
  .handler(({ data }) => admin.listOrders(data.search));

export const adminOrder = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ orderId: uuid }).parse(d))
  .handler(({ data }) => admin.getOrder(data.orderId));

export const adminRefund = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ orderId: uuid, itemIds: z.array(uuid).min(1).max(40), reason: z.string().trim().min(3).max(500) }).parse(d))
  .handler(({ data, context }) => admin.refundItems(context.adminId, data.orderId, data.itemIds, data.reason));

export const adminOrderAction = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ orderId: uuid, action: z.enum(["recheck", "clear_review", "resend_confirmation"]) }).parse(d))
  .handler(({ data }) =>
    data.action === "recheck"
      ? admin.recheckOrder(data.orderId)
      : data.action === "clear_review"
        ? admin.clearReview(data.orderId)
        : admin.resendConfirmation(data.orderId),
  );

export const adminUpdateSupport = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ id: uuid, status: z.enum(["open", "in_progress", "resolved"]), notes: line(4000) }).parse(d))
  .handler(({ data }) => admin.updateSupport(data.id, data.status, data.notes));

export const adminSavePolicy = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) =>
    z
      .object({ slug: z.string().regex(/^[a-z0-9-]{1,60}$/), title: z.string().trim().min(2).max(120), summary: line(300), body: z.string().trim().min(50).max(60000) })
      .parse(d),
  )
  .handler(({ data, context }) => admin.savePolicy(context.adminId, data));

const optionalEmail = z.union([z.literal(""), z.string().trim().email().max(254)]);

export const adminSaveSettings = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) =>
    z
      .object({
        legalName: line(200),
        tradingName: line(200),
        registrationNumber: line(100),
        taxNumber: line(100),
        registeredAddress: line(500),
        supportEmail: optionalEmail,
        privacyEmail: optionalEmail,
        governingLaw: line(300),
        about: line(4000),
        eligibleCountries: z.array(z.string().max(3)).max(250),
        businessPhone: line(30),
        businessCountry: line(2),
        stripeAccountCountry: line(2),
      })
      .parse(d),
  )
  .handler(({ data, context }) => admin.saveSettings(context.adminId, data));

export const adminSystemAction = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) =>
    z
      .discriminatedUnion("action", [
        z.object({ action: z.literal("run_queue") }),
        z.object({ action: z.literal("retry_email"), id: uuid }),
        z.object({ action: z.literal("reprocess_event"), id: z.string().regex(/^evt_[A-Za-z0-9_]{1,80}$/) }),
        z.object({ action: z.literal("send_tracking") }),
      ])
      .parse(d),
  )
  .handler(({ data }) =>
    data.action === "run_queue"
      ? admin.runQueue()
      : data.action === "retry_email"
        ? admin.retryEmail(data.id)
        : data.action === "send_tracking"
          ? admin.sendTracking()
          : admin.reprocessEvent(data.id),
  );

export const adminSaveCategory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ key: z.string().regex(/^[a-z][a-z0-9-]{0,49}$/), label: z.string().trim().min(2).max(60), line: line(200), position: z.number().int().min(0).max(1000), visible: z.boolean() }).parse(d))
  .handler(({ data }) => admin.saveCategory(data));
