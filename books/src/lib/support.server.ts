import { getRequest } from "@tanstack/react-start/server";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { publicSupabase } from "./catalog.server";
import { siteUrl } from "./config.server";
import { emailStatus, enqueueEmail, processEmailQueue } from "./email.server";
import { ownerNotificationEmail, supportAcknowledgementEmail } from "./email-templates";
import { withdrawalStatement } from "./site";
import { fetchSettings } from "./site.server";

/** The signed-in user's id when the request carries a valid session, else null. */
export async function optionalUserId(): Promise<string | null> {
  const header = getRequest().headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (token.split(".").length !== 3) return null;
  const { data } = await publicSupabase().auth.getClaims(token);
  return data?.claims?.sub ?? null;
}

function newProtocol(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `RFS-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export type SupportInput = {
  kind: string;
  name: string;
  email: string;
  orderNumber: string;
  message: string;
};

export type SupportResult =
  | { ok: true; protocol: string; receivedAt: string; statement: string | null; confirmationEmail: "sent" | "queued" | "failed" | "missing" }
  | { ok: false; error: string };

export async function recordSupportRequest(input: SupportInput): Promise<SupportResult> {
  const email = input.email.trim().toLowerCase();
  const orderNumber = input.orderNumber.trim().toUpperCase();
  // Ad-hoc abuse cap: there is no platform rate limiter, so cap by address per day.
  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const recent = await supabaseAdmin
    .from("support_requests")
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .gte("created_at", since);
  if ((recent.count ?? 0) >= 5) {
    return { ok: false, error: "We already have several recent messages from this address. Please wait for our reply." };
  }

  const userId = await optionalUserId();
  const statement =
    input.kind === "withdrawal"
      ? withdrawalStatement({ name: input.name.trim(), orderNumber, summary: input.message })
      : null;
  const { data, error } = await supabaseAdmin
    .from("support_requests")
    .insert({
      protocol: newProtocol(),
      kind: input.kind,
      name: input.name.trim(),
      email,
      order_number: orderNumber || null,
      message: input.message.trim() || (statement ?? ""),
      statement,
      user_id: userId,
    })
    .select("id,protocol,created_at")
    .single();
  if (error) {
    console.error(`[support] insert failed: ${error.message}`);
    return { ok: false, error: "We could not record your request. Please try again." };
  }

  const settings = await fetchSettings();
  const payload = {
    protocol: data.protocol,
    kind: input.kind,
    name: input.name.trim(),
    email,
    orderNumber: orderNumber || null,
    message: input.message.trim(),
    statement,
    createdAt: data.created_at,
    settings,
    siteUrl: siteUrl(),
  };
  const ackKey = `support-ack:${data.id}`;
  try {
    await enqueueEmail({
      dedupeKey: ackKey,
      kind: input.kind === "withdrawal" ? "withdrawal_confirmation" : "support_acknowledgement",
      to: email,
      content: supportAcknowledgementEmail(payload),
      supportRequestId: data.id,
    });
    if (settings.supportEmail) {
      await enqueueEmail({
        dedupeKey: `support-owner:${data.id}`,
        kind: "owner_notification",
        to: settings.supportEmail,
        content: ownerNotificationEmail(payload),
        supportRequestId: data.id,
      });
    }
    await processEmailQueue();
  } catch (e) {
    console.error(`[support] email step failed: ${e instanceof Error ? e.message : "unknown"}`);
  }
  return {
    ok: true,
    protocol: data.protocol,
    receivedAt: data.created_at,
    statement,
    confirmationEmail: await emailStatus(ackKey),
  };
}
