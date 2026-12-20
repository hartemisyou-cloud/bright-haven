import { supabaseAdmin } from "@/integrations/supabase/client.server";

const LINK_LIFETIME_MS = 3 * 60_000;

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** The paid order behind an active licence, or null. Checked on every link and every download. */
async function entitlement(userId: string, sku: string): Promise<{ orderId: string } | null> {
  const lib = await supabaseAdmin
    .from("library_items")
    .select("order_id,order_item_id,revoked_at")
    .eq("user_id", userId)
    .eq("sku", sku)
    .maybeSingle();
  if (lib.error) throw new Error(lib.error.message);
  if (!lib.data || lib.data.revoked_at || !lib.data.order_id) return null;
  const order = await supabaseAdmin.from("orders").select("id,status,user_id").eq("id", lib.data.order_id).maybeSingle();
  if (order.error) throw new Error(order.error.message);
  if (!order.data || order.data.user_id !== userId) return null;
  if (order.data.status !== "paid" && order.data.status !== "partially_refunded") return null;
  if (lib.data.order_item_id) {
    const item = await supabaseAdmin.from("order_items").select("refunded_at").eq("id", lib.data.order_item_id).maybeSingle();
    if (item.error) throw new Error(item.error.message);
    if (!item.data || item.data.refunded_at) return null;
  }
  return { orderId: order.data.id };
}

export async function createDownloadLink(
  userId: string,
  sku: string,
  format: "pdf" | "epub",
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!(await entitlement(userId, sku))) {
    return { ok: false, error: "This title is not in your library, or its order is not paid." };
  }
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const now = Date.now();
  await supabaseAdmin.from("download_tokens").delete().lt("expires_at", new Date(now - 24 * 3600_000).toISOString());
  const { error } = await supabaseAdmin.from("download_tokens").insert({
    token_hash: await sha256Hex(token),
    user_id: userId,
    sku,
    format,
    expires_at: new Date(now + LINK_LIFETIME_MS).toISOString(),
  });
  if (error) throw new Error(error.message);
  return { ok: true, url: `/api/downloads/${token}` };
}

const text = (message: string, status: number) =>
  new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

export async function serveDownload(token: string, request: Request): Promise<Response> {
  if (!/^[0-9a-f]{64}$/.test(token)) return text("Not found.", 404);
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return text("Sign in to download your books.", 401);
  const { data, error } = await supabaseAdmin.auth.getClaims(auth.slice(7));
  const userId = data?.claims?.sub;
  if (error || typeof userId !== "string") return text("Sign in again to download your books.", 401);
  const now = new Date().toISOString();
  // Single use: only the request that flips used_at gets the file.
  const claim = await supabaseAdmin
    .from("download_tokens")
    .update({ used_at: now })
    .eq("token_hash", await sha256Hex(token))
    .eq("user_id", userId)
    .is("used_at", null)
    .gt("expires_at", now)
    .select("user_id,sku,format");
  if (claim.error) return text("The download could not be prepared. Please try again from My Library.", 500);
  const link = claim.data[0];
  if (!link) return text("This download link has expired or was already used. Go back to My Library and press the button again.", 410);

  const ent = await entitlement(link.user_id, link.sku);
  if (!ent) return text("This title is no longer available in your library.", 403);

  const [asset, product] = await Promise.all([
    supabaseAdmin.rpc("get_book_asset", { p_sku: link.sku, p_format: link.format }),
    supabaseAdmin.from("products").select("slug").eq("sku", link.sku).maybeSingle(),
  ]);
  const file = asset.data?.[0];
  if (asset.error || !file) {
    console.error(`[download] missing asset ${link.sku}/${link.format}: ${asset.error?.message ?? "no row"}`);
    return text("This file is not available right now. Please contact us so we can restore it.", 404);
  }
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    const binary = atob(file.payload_b64.replace(/\s+/g, ""));
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } catch {
    return text("This file is not available right now. Please contact us so we can restore it.", 500);
  }

  // The file is in hand: record the download and first-download timestamp in one
  // transaction, rechecking the licence under the same order lock used by refunds.
  const recorded = await supabaseAdmin.rpc("record_download", {
    p_user: link.user_id, p_sku: link.sku, p_format: link.format, p_order: ent.orderId,
  });
  if (recorded.error) return text("The download could not be recorded. Please try again from My Library.", 500);
  if (recorded.data !== true) return text("This title is no longer available in your library.", 403);

  const name = `${product.data?.slug ?? link.sku.toLowerCase()}.${link.format}`;
  return new Response(bytes, {
    headers: {
      "Content-Type": link.format === "pdf" ? "application/pdf" : "application/epub+zip",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
