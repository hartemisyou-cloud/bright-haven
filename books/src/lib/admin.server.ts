import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { SUBJECTS } from "./catalog";
import { emailConfig, paymentConfig, trackingConfig, PROBLEM_TEXT } from "./config.server";
import { processEmailQueue } from "./email.server";
import { allowedPrices, slugify, validateBookFile } from "./file-rules";
import { queueOrderConfirmation, reconcile } from "./orders.server";
import { drainTrackingOutbox } from "./tracking.server";
import { BLOCKED_COUNTRIES, PHONE_PATTERN } from "./site";
import { createStripeApi, StripeError } from "./stripe-api";
import { HANDLED_EVENTS } from "./webhook";

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };
const fail = (error: string): ActionResult => ({ ok: false, error });
const done = (message: string): ActionResult => ({ ok: true, message });

const count = async (table: "orders" | "email_outbox" | "stripe_events" | "support_requests", column: string, value: string | boolean) => {
  const { count: n } = await supabaseAdmin.from(table).select("*", { count: "exact", head: true }).eq(column, value);
  return n ?? 0;
};

export async function overview() {
  const pay = paymentConfig();
  const mail = emailConfig();
  let stripeReachable: "ok" | "not_checked" | string = "not_checked";
  if (pay.secretKey) {
    try {
      await createStripeApi(pay.secretKey).ping();
      stripeReachable = "ok";
    } catch (e) {
      stripeReachable = e instanceof Error ? e.message : "Stripe could not be reached";
    }
  }
  const [settings, lastEvent, products, manifest, priv] = await Promise.all([
    supabaseAdmin.from("merchant_settings").select("eligible_countries,legal_name,support_email").maybeSingle(),
    supabaseAdmin.from("stripe_events").select("type,status,received_at").order("received_at", { ascending: false }).limit(1),
    supabaseAdmin.from("products").select("sku,kind,sales_enabled,published"),
    supabaseAdmin.rpc("book_asset_manifest"),
    supabaseAdmin.from("merchant_private").select("stripe_account_country").maybeSingle(),
  ]);
  const books = (products.data ?? []).filter((p) => p.kind === "book");
  const files = manifest.data ?? [];
  const complete = books.filter((b) => ["pdf", "epub"].every((f) => files.some((a) => a.sku === b.sku && a.format === f && a.bytes > 0))).length;
  return {
    payments: {
      ready: pay.ok,
      problems: pay.problems.map((p) => PROBLEM_TEXT[p]),
      // Only ever "test": live keys are refused before they are used.
      mode: pay.secretKey ? "test" : "not connected",
      stripeReachable,
      webhookSecretSet: Boolean(pay.webhookSecret),
      webhookPath: "/api/public/stripe/webhook",
      siteUrl: pay.siteUrl,
      handledEvents: [...HANDLED_EVENTS],
      lastEvent: lastEvent.data?.[0] ?? null,
      accountCountry: priv.data?.stripe_account_country ?? "",
    },
    email: { ready: mail.ok, problems: mail.problems.map((p) => PROBLEM_TEXT[p]), from: mail.from },
    eligibleCountries: settings.data?.eligible_countries ?? [],
    companyFilled: Boolean(settings.data?.legal_name && settings.data.support_email),
    catalogue: {
      products: products.data?.length ?? 0,
      onSale: (products.data ?? []).filter((p) => p.sales_enabled).length,
      booksWithBothFiles: complete,
      books: books.length,
    },
    counts: {
      paidOrders: await count("orders", "status", "paid"),
      pendingOrders: await count("orders", "status", "pending"),
      needsReview: await count("orders", "needs_review", true),
      emailsQueued: await count("email_outbox", "status", "queued"),
      emailsFailed: await count("email_outbox", "status", "failed"),
      eventsFailed: await count("stripe_events", "status", "failed"),
      supportOpen: await count("support_requests", "status", "open"),
    },
  };
}

// ---------- products, kits, files ----------
export async function listProducts() {
  const [products, kits, manifest, categories] = await Promise.all([
    supabaseAdmin.from("products").select("sku,kind,title,slug,category,position,price_cents,published,sales_enabled").order("position"),
    supabaseAdmin.from("kit_items").select("kit_sku,book_sku,position").order("position"),
    supabaseAdmin.rpc("book_asset_manifest"),
    supabaseAdmin.from("categories").select("key,label,line,position,visible").order("position"),
  ]);
  if (products.error || kits.error || manifest.error) throw new Error("Could not load the catalogue");
  return { products: products.data, kitItems: kits.data, files: manifest.data, categories: categories.data ?? [] };
}

async function filesComplete(sku: string, kind: string): Promise<boolean> {
  const members =
    kind === "kit" ? ((await supabaseAdmin.from("kit_items").select("book_sku").eq("kit_sku", sku)).data ?? []).map((k) => k.book_sku) : [sku];
  if (members.length === 0) return false;
  const { data } = await supabaseAdmin.rpc("book_asset_manifest");
  return members.every((m) => ["pdf", "epub"].every((f) => (data ?? []).some((a) => a.sku === m && a.format === f && a.bytes > 0)));
}

async function validCategory(kind: string, category: string): Promise<boolean> {
  if (kind === "kit") return category === "Collections";
  const { data, error } = await supabaseAdmin.from("categories").select("key").eq("label", category).maybeSingle();
  return !error && Boolean(data);
}

export async function saveProduct(input: {
  sku: string;
  title: string;
  category: string;
  priceCents: number;
  published: boolean;
  salesEnabled: boolean;
}): Promise<ActionResult> {
  const { data: current } = await supabaseAdmin.from("products").select("sku,kind").eq("sku", input.sku).maybeSingle();
  if (!current) return fail("That product does not exist.");
  if (!allowedPrices(current.kind).includes(input.priceCents)) return fail("That price is not one of the allowed price levels.");
  if (!(await validCategory(current.kind, input.category))) return fail("Choose one of the existing subjects.");
  if (input.salesEnabled && !input.published) return fail("A hidden product cannot be on sale.");
  if (input.salesEnabled && !(await filesComplete(current.sku, current.kind))) {
    return fail("Sales cannot be opened: the PDF and EPUB of every book in this product must be in place first.");
  }
  const { error } = await supabaseAdmin
    .from("products")
    .update({ title: input.title, category: input.category, price_cents: input.priceCents, published: input.published, sales_enabled: input.salesEnabled })
    .eq("sku", input.sku);
  return error ? fail(error.message) : done(`${input.sku} saved.`);
}

export async function createProduct(input: { kind: "book" | "kit"; title: string; category: string; priceCents: number }): Promise<ActionResult> {
  if (!allowedPrices(input.kind).includes(input.priceCents)) return fail("That price is not one of the allowed price levels.");
  if (!(await validCategory(input.kind, input.category))) return fail("Choose one of the existing subjects.");
  const slug = slugify(input.title);
  if (slug.length < 2) return fail("The title needs letters or numbers.");
  const { data: existing } = await supabaseAdmin.from("products").select("sku,position,kind").eq("kind", input.kind);
  const numbers = (existing ?? []).map((p) => Number.parseInt(p.sku.replace(/\D/g, ""), 10)).filter(Number.isFinite);
  const next = Math.max(0, ...numbers) + 1;
  if (next > (input.kind === "kit" ? 99 : 999)) return fail("No SKU numbers are left for this type.");
  const sku = input.kind === "kit" ? `RF-K${String(next).padStart(2, "0")}` : `RF-${String(next).padStart(3, "0")}`;
  const { error } = await supabaseAdmin.from("products").insert({
    sku,
    kind: input.kind,
    title: input.title,
    slug,
    category: input.category,
    position: input.kind === "kit" ? 100 + next : next,
    price_cents: input.priceCents,
    // New products start hidden and never on sale.
    published: false,
    sales_enabled: false,
  });
  return error ? fail(error.code === "23505" ? "A product with that title already exists." : error.message) : done(`${sku} created, hidden and not on sale.`);
}

export async function setKitMembers(kitSku: string, members: string[]): Promise<ActionResult> {
  const unique = [...new Set(members)];
  if (unique.length !== members.length) return fail("A book can be in a kit only once.");
  if (unique.length < 2 || unique.length > 6) return fail("A kit holds between 2 and 6 books.");
  const { data: kit } = await supabaseAdmin.from("products").select("sku,kind,sales_enabled").eq("sku", kitSku).maybeSingle();
  if (!kit || kit.kind !== "kit") return fail("That kit does not exist.");
  const { data: books } = await supabaseAdmin.from("products").select("sku").eq("kind", "book").in("sku", unique);
  if ((books ?? []).length !== unique.length) return fail("Every member must be an existing book.");
  if (kit.sales_enabled) return fail("Close sales for this kit before changing what it contains.");
  const { data, error } = await supabaseAdmin.rpc("replace_kit_members", { p_kit: kitSku, p_members: unique });
  return error ? fail(error.message) : done(`${kitSku} now contains ${data} books.`);
}

export async function replaceAsset(sku: string, format: "pdf" | "epub", bytes: Uint8Array<ArrayBuffer>): Promise<ActionResult> {
  const problem = validateBookFile(bytes, format);
  if (problem) return fail(problem);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const sha256 = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  // The database checks the checksum again before the stored file is replaced.
  const { data, error } = await supabaseAdmin.rpc("put_book_asset", { p_sku: sku, p_format: format, p_payload_b64: btoa(binary), p_sha256: sha256 });
  if (error) return fail(error.message.includes("RF_UNKNOWN_BOOK") ? "Files can only be attached to a book." : `The file was not stored: ${error.message}`);
  return done(`${sku} ${format.toUpperCase()} replaced (${data} bytes, sha256 ${sha256.slice(0, 12)}…).`);
}

// ---------- orders ----------
export async function listOrders(search: string) {
  let q = supabaseAdmin
    .from("orders")
    .select("id,order_number,status,total_cents,refunded_cents,created_at,paid_at,customer_email,country,billing_country,needs_review")
    .order("created_at", { ascending: false })
    .limit(100);
  const term = search.trim();
  if (/^RFO-[A-Z0-9]{1,10}$/i.test(term)) q = q.ilike("order_number", `${term}%`);
  else if (term) q = q.ilike("customer_email", `%${term.replace(/[%_,()]/g, "")}%`);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data;
}

export async function getOrder(orderId: string) {
  const [order, refunds, emails, events, downloads] = await Promise.all([
    supabaseAdmin
      .from("orders")
      .select(
        "id,order_number,status,total_cents,refunded_cents,created_at,paid_at,customer_email,country,billing_country,card_country,consent,failure_reason,needs_review,review_note,title_first_downloads,stripe_payment_intent_id,order_items(id,sku,title,price_cents,kind,licensed_skus,refunded_at)",
      )
      .eq("id", orderId)
      .maybeSingle(),
    supabaseAdmin.from("refunds").select("id,amount_cents,status,order_item_ids,reason,created_at,stripe_refund_id").eq("order_id", orderId).order("created_at"),
    supabaseAdmin.from("email_outbox").select("id,kind,status,attempts,last_error,created_at,sent_at").eq("order_id", orderId).order("created_at"),
    supabaseAdmin.from("stripe_events").select("event_id,type,status,attempts,last_error,received_at").eq("order_id", orderId).order("received_at"),
    supabaseAdmin.from("download_events").select("sku,format,created_at").eq("order_id", orderId).order("created_at", { ascending: false }).limit(50),
  ]);
  if (order.error) throw new Error(order.error.message);
  return { order: order.data, refunds: refunds.data ?? [], emails: emails.data ?? [], events: events.data ?? [], downloads: downloads.data ?? [] };
}

export async function refundItems(adminId: string, orderId: string, itemIds: string[], reason: string): Promise<ActionResult> {
  const cfg = paymentConfig();
  // classifyStripeKey only lets a test key through, so this can never refund real money.
  if (!cfg.secretKey) return fail("Refunds need Stripe test mode to be connected. Nothing was refunded.");
  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("id,status,total_cents,refunded_cents,stripe_payment_intent_id,livemode,order_items(id)")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return fail("That order does not exist.");
  if (order.livemode) return fail("This order is not a test-mode order.");
  if ((order.status !== "paid" && order.status !== "partially_refunded") || !order.stripe_payment_intent_id) {
    return fail("Only a paid order can be refunded.");
  }
  // The reservation locks the order: overlapping or excessive requests are refused in the database.
  const reserved = await supabaseAdmin.rpc("reserve_refund", { p_order_id: order.id, p_item_ids: itemIds, p_reason: reason, p_admin: adminId });
  if (reserved.error) {
    const m = reserved.error.message;
    return fail(
      m.includes("RF_REFUND_IN_PROGRESS")
        ? "A refund for one of these titles is already in progress. Check the order with Stripe before trying again."
        : m.includes("RF_ITEMS")
          ? "Choose titles from this order that have not been refunded."
          : m.includes("RF_NOTHING_LEFT")
            ? "Nothing is left to refund on this order."
            : m.includes("RF_NOT_REFUNDABLE")
              ? "Only a paid test-mode order can be refunded."
              : m,
    );
  }
  const row = { data: { id: reserved.data[0]?.refund_id ?? "" } };
  const amount = reserved.data[0]?.amount_cents ?? 0;
  if (!row.data.id || amount <= 0) return fail("The refund could not be reserved. Nothing was refunded.");
  try {
    const refund = await createStripeApi(cfg.secretKey).createRefund({
      paymentIntentId: order.stripe_payment_intent_id,
      amountCents: amount,
      orderId: order.id,
      refundRowId: row.data.id,
    });
    const status = refund.status === "succeeded" || refund.status === "failed" || refund.status === "canceled" ? refund.status : "pending";
    await supabaseAdmin.from("refunds").update({ stripe_refund_id: refund.id, status }).eq("id", row.data.id);
  } catch (e) {
    await supabaseAdmin.from("refunds").update({ status: "failed" }).eq("id", row.data.id);
    return fail(`Stripe refused the refund: ${e instanceof StripeError ? e.message : "request failed"}. Nothing was refunded.`);
  }
  const outcome = await reconcile(order.id);
  return done(
    `Refund of $${(amount / 100).toFixed(2)} sent to Stripe (test mode). Access is removed only once Stripe confirms it. The order is now: ${outcome}.`,
  );
}

export async function recheckOrder(orderId: string): Promise<ActionResult> {
  if (!paymentConfig().secretKey) return fail("Stripe is not connected, so the order cannot be checked.");
  try {
    return done(`Checked with Stripe. The order is now: ${await reconcile(orderId)}.`);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "The check failed.");
  }
}

export async function clearReview(orderId: string): Promise<ActionResult> {
  const { error } = await supabaseAdmin.from("orders").update({ needs_review: false }).eq("id", orderId);
  return error ? fail(error.message) : done("Marked as reviewed.");
}

export async function resendConfirmation(orderId: string): Promise<ActionResult> {
  const { data: order } = await supabaseAdmin.from("orders").select("id,status").eq("id", orderId).maybeSingle();
  if (!order || !["paid", "partially_refunded", "refunded"].includes(order.status)) return fail("Only a paid order has a confirmation email.");
  await queueOrderConfirmation(order.id);
  const { data: original } = await supabaseAdmin
    .from("email_outbox")
    .select("kind,to_email,subject,body_text,body_html,status")
    .eq("dedupe_key", `order-confirmation:${order.id}`)
    .maybeSingle();
  if (!original) return fail("The confirmation could not be prepared (the site address or the customer's email is missing).");
  if (original.status === "sent") {
    const { error } = await supabaseAdmin.from("email_outbox").insert({
      dedupe_key: `order-confirmation:${order.id}:resend:${Date.now()}`,
      kind: original.kind,
      to_email: original.to_email,
      subject: original.subject,
      body_text: original.body_text,
      body_html: original.body_html,
      order_id: order.id,
    });
    if (error) return fail(error.message);
  } else {
    await supabaseAdmin
      .from("email_outbox")
      .update({ status: "queued", next_attempt_at: new Date().toISOString() })
      .eq("dedupe_key", `order-confirmation:${order.id}`);
  }
  return runQueue();
}

// ---------- customers and deliveries ----------
export async function listCustomers() {
  const users = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (users.error) throw new Error(users.error.message);
  const [profiles, orders, licences] = await Promise.all([
    supabaseAdmin.from("profiles").select("id,display_name"),
    supabaseAdmin.from("orders").select("user_id,status,total_cents,refunded_cents").in("status", ["paid", "partially_refunded", "refunded"]),
    supabaseAdmin.from("library_items").select("user_id,revoked_at"),
  ]);
  return users.data.users.map((u) => {
    const mine = (orders.data ?? []).filter((o) => o.user_id === u.id);
    return {
      id: u.id,
      email: u.email ?? "",
      name: (profiles.data ?? []).find((p) => p.id === u.id)?.display_name ?? "",
      createdAt: u.created_at,
      confirmed: Boolean(u.email_confirmed_at),
      lastSignInAt: u.last_sign_in_at ?? null,
      paidOrders: mine.length,
      spentCents: mine.reduce((s, o) => s + o.total_cents - o.refunded_cents, 0),
      licences: (licences.data ?? []).filter((l) => l.user_id === u.id && !l.revoked_at).length,
    };
  });
}

export async function listDeliveries() {
  const [licences, downloads] = await Promise.all([
    supabaseAdmin
      .from("library_items")
      .select("user_id,sku,granted_at,revoked_at,revoke_reason,orders(order_number,customer_email)")
      .order("granted_at", { ascending: false })
      .limit(100),
    supabaseAdmin.from("download_events").select("id,user_id,sku,format,created_at,order_id").order("created_at", { ascending: false }).limit(100),
  ]);
  if (licences.error || downloads.error) throw new Error("Could not load deliveries");
  return { licences: licences.data, downloads: downloads.data };
}

// ---------- support ----------
export async function listSupport() {
  const { data, error } = await supabaseAdmin
    .from("support_requests")
    .select("id,protocol,kind,name,email,order_number,message,statement,status,admin_notes,created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return data;
}

export async function updateSupport(id: string, status: string, notes: string): Promise<ActionResult> {
  const { error } = await supabaseAdmin.from("support_requests").update({ status, admin_notes: notes }).eq("id", id);
  return error ? fail(error.message) : done("Request updated.");
}

// ---------- policies and company ----------
export async function listPolicies() {
  const { data, error } = await supabaseAdmin.from("policies").select("slug,title,summary,body,version,updated_at").order("position");
  if (error) throw new Error(error.message);
  return data;
}

export async function savePolicy(adminId: string, input: { slug: string; title: string; summary: string; body: string }): Promise<ActionResult> {
  const { data: current } = await supabaseAdmin.from("policies").select("version,title,summary,body").eq("slug", input.slug).maybeSingle();
  if (!current) return fail("That policy does not exist.");
  if (current.title === input.title && current.summary === input.summary && current.body.trim() === input.body.trim()) {
    return fail("Nothing changed, so no new version was published.");
  }
  const { data: version, error } = await supabaseAdmin.rpc("publish_policy", {
    p_slug: input.slug, p_title: input.title, p_summary: input.summary, p_body: input.body,
    p_admin: adminId, p_expected_version: current.version,
  });
  return error ? fail(error.message) : done(`Version ${version} published.`);
}

export type SettingsInput = {
  legalName: string;
  tradingName: string;
  registrationNumber: string;
  taxNumber: string;
  registeredAddress: string;
  supportEmail: string;
  privacyEmail: string;
  governingLaw: string;
  about: string;
  eligibleCountries: string[];
  businessPhone: string;
  businessCountry: string;
  /** Private: never part of the public site data. */
  stripeAccountCountry: string;
};

export async function saveSettings(adminId: string, s: SettingsInput): Promise<ActionResult> {
  const countries = [...new Set(s.eligibleCountries.map((c) => c.trim().toUpperCase()).filter(Boolean))];
  if (countries.some((c) => !/^[A-Z]{2}$/.test(c))) return fail("Countries must be two-letter ISO codes, for example US or GB.");
  if (countries.some((c) => (BLOCKED_COUNTRIES as readonly string[]).includes(c))) return fail("Brazil can never be an eligible country.");
  const phone = s.businessPhone.trim();
  if (phone && !PHONE_PATTERN.test(phone)) return fail("The telephone number may contain digits, spaces, brackets, dots and hyphens, with an optional leading +.");
  const businessCountry = s.businessCountry.trim().toUpperCase();
  const stripeCountry = s.stripeAccountCountry.trim().toUpperCase();
  if ([businessCountry, stripeCountry].some((c) => c && !/^[A-Z]{2}$/.test(c))) return fail("Countries must be two-letter ISO codes, for example US or GB.");
  const priv = await supabaseAdmin
    .from("merchant_private")
    .update({ stripe_account_country: stripeCountry, updated_at: new Date().toISOString(), updated_by: adminId })
    .eq("id", true);
  if (priv.error) return fail(priv.error.message);
  const { error } = await supabaseAdmin
    .from("merchant_settings")
    .update({
      legal_name: s.legalName,
      trading_name: s.tradingName,
      registration_number: s.registrationNumber,
      tax_number: s.taxNumber,
      registered_address: s.registeredAddress,
      support_email: s.supportEmail,
      privacy_email: s.privacyEmail,
      governing_law: s.governingLaw,
      about: s.about,
      eligible_countries: countries,
      business_phone: phone,
      business_country: businessCountry,
      updated_at: new Date().toISOString(),
      updated_by: adminId,
    })
    .eq("id", true);
  return error ? fail(error.message) : done("Company details saved.");
}

// ---------- system ----------
export async function listSystem() {
  const [emails, events, trackingRows, purchases] = await Promise.all([
    supabaseAdmin
      .from("email_outbox")
      .select("id,kind,to_email,subject,status,attempts,last_error,created_at,sent_at,next_attempt_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabaseAdmin
      .from("stripe_events")
      .select("event_id,type,livemode,status,attempts,last_error,received_at,order_id")
      .order("received_at", { ascending: false })
      .limit(100),
    supabaseAdmin
      .from("tracking_outbox")
      .select("id,external_purchase_id,provider,event_kind,status,attempts,last_error,stable_event_id,created_at,sent_at,next_attempt_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabaseAdmin
      .from("external_purchases")
      .select("id,order_id,public_token,source_origin,campaign_slug,ebook_sku,attribution,created_at")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);
  if (emails.error || events.error || trackingRows.error || purchases.error) throw new Error("Could not load the system log");
  const cfg = trackingConfig();
  const orderIds = (purchases.data ?? []).map((r: { order_id: string }) => r.order_id);
  const ordersById = new Map<string, { stripe_session_id: string | null; total_cents: number; paid_at: string | null; customer_email: string | null }>();
  if (orderIds.length > 0) {
    const { data: orders } = await supabaseAdmin.from("orders").select("id,stripe_session_id,total_cents,paid_at,customer_email").in("id", orderIds);
    for (const o of orders ?? []) ordersById.set(o.id, o);
  }
  const trackingPurchases = (purchases.data ?? []).map((r) => {
    const attribution = (r.attribution ?? {}) as Record<string, unknown>;
    const order = ordersById.get(r.order_id);
    return {
      id: r.id,
      order_id: r.order_id,
      campaign_slug: r.campaign_slug,
      ebook_sku: r.ebook_sku,
      source_origin: r.source_origin,
      created_at: r.created_at,
      hasFbc: typeof attribution.fbc === "string" && attribution.fbc.startsWith("fb.1."),
      hasFbp: typeof attribution.fbp === "string" && attribution.fbp.startsWith("fb.1."),
      hasFbclid: typeof attribution.fbclid === "string" && attribution.fbclid.length > 0,
      utmSource: typeof attribution.utm_source === "string" ? attribution.utm_source : null,
      utmMedium: typeof attribution.utm_medium === "string" ? attribution.utm_medium : null,
      utmCampaignAlias: typeof attribution.utm_campaign === "string" ? attribution.utm_campaign : null,
      stripe_session_id: order?.stripe_session_id ?? null,
      total_cents: order?.total_cents ?? null,
      paid_at: order?.paid_at ?? null,
    };
  });
  return {
    emails: emails.data,
    events: events.data,
    tracking: trackingRows.data,
    trackingPurchases,
    trackingConfig: { ok: cfg.ok, problems: cfg.problems, metaPixelId: cfg.metaPixelId },
  };
}

export async function sendTracking(): Promise<ActionResult> {
  const cfg = trackingConfig();
  if (!cfg.metaPixelId && !cfg.utmifyToken) return fail(`Tracking is not configured yet: missing ${cfg.problems.join(", ")}.`);
  try {
    const r = await drainTrackingOutbox(25);
    if (r.claimed === 0) return done("No pending tracking items to send.");
    return r.failed > 0 ? fail(`${r.sent} sent, ${r.blocked} blocked, ${r.failed} still pending. See the tracking rows below.`) : done(`${r.sent} sent${r.blocked ? `, ${r.blocked} blocked` : ""}.`);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Tracking send failed.");
  }
}

export async function runQueue(): Promise<ActionResult> {
  const r = await processEmailQueue(20);
  if (r.notConfigured) return fail("Email sending is not set up, so nothing was sent. The emails stay queued.");
  return r.failed > 0 ? fail(`${r.sent} sent, ${r.failed} failed. See the error on each row.`) : done(`${r.sent} sent.`);
}

export async function retryEmail(id: string): Promise<ActionResult> {
  const { error } = await supabaseAdmin
    .from("email_outbox")
    .update({ status: "queued", next_attempt_at: new Date().toISOString() })
    .eq("id", id)
    .neq("status", "sent");
  return error ? fail(error.message) : runQueue();
}

export async function reprocessEvent(eventId: string): Promise<ActionResult> {
  const { data: ev } = await supabaseAdmin.from("stripe_events").select("event_id,order_id,status,attempts,livemode").eq("event_id", eventId).maybeSingle();
  if (!ev) return fail("That event does not exist.");
  if (ev.livemode) return fail("Live-mode events are never processed.");
  if (!ev.order_id) return fail("This event is not linked to an order.");
  if (!paymentConfig().secretKey) return fail("Stripe is not connected, so the event cannot be reprocessed.");
  try {
    const outcome = await reconcile(ev.order_id);
    await supabaseAdmin
      .from("stripe_events")
      .update({ status: "processed", last_error: null, attempts: ev.attempts + 1, processed_at: new Date().toISOString() })
      .eq("event_id", eventId);
    return done(`Reprocessed. The order is now: ${outcome}.`);
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown error";
    await supabaseAdmin.from("stripe_events").update({ status: "failed", last_error: message.slice(0, 500), attempts: ev.attempts + 1 }).eq("event_id", eventId);
    return fail(`Still failing: ${message}`);
  }
}

// Categories keep a stable key/name once used by a product. Renaming cannot silently
// rewrite the original catalogue: create a new category and move a product explicitly.
export async function saveCategory(input: { key: string; label: string; line: string; position: number; visible: boolean }): Promise<ActionResult> {
  const { data: old } = await supabaseAdmin.from("categories").select("label").eq("key", input.key).maybeSingle();
  if (old && old.label !== input.label) {
    const { count } = await supabaseAdmin.from("products").select("sku", { count: "exact", head: true }).eq("category", old.label);
    if ((count ?? 0) > 0) return fail("This category is used by products. Keep its name, or create a new category and move those products explicitly.");
  }
  const { error } = await supabaseAdmin.from("categories").upsert(input, { onConflict: "key" });
  return error ? fail(error.message) : done("Category saved.");
}
