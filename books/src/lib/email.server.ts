import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { emailConfig, PROBLEM_TEXT } from "./config.server";
import type { EmailContent } from "./email-templates";

// Durable outbox: a row is written first, then delivery is attempted. Nothing is ever marked
// "sent" unless Resend accepted it.
const BACKOFF_MINUTES = [1, 5, 30, 120, 720];
const MAX_ATTEMPTS = BACKOFF_MINUTES.length + 1;

export async function enqueueEmail(input: {
  dedupeKey: string;
  kind: string;
  to: string;
  content: EmailContent;
  orderId?: string;
  supportRequestId?: string;
}): Promise<void> {
  const { error } = await supabaseAdmin.from("email_outbox").upsert(
    {
      dedupe_key: input.dedupeKey,
      kind: input.kind,
      to_email: input.to,
      subject: input.content.subject,
      body_text: input.content.text,
      body_html: input.content.html,
      order_id: input.orderId ?? null,
      support_request_id: input.supportRequestId ?? null,
    },
    { onConflict: "dedupe_key", ignoreDuplicates: true },
  );
  if (error) throw new Error(`Could not queue email: ${error.message}`);
}

export type QueueResult = { sent: number; failed: number; notConfigured: boolean };

export async function processEmailQueue(limit = 5): Promise<QueueResult> {
  const cfg = emailConfig();
  if (!cfg.ok || !cfg.apiKey || !cfg.from) {
    await supabaseAdmin
      .from("email_outbox")
      .update({ last_error: `Not sent: ${cfg.problems.map((p) => PROBLEM_TEXT[p]).join(" ")}` })
      .eq("status", "queued");
    return { sent: 0, failed: 0, notConfigured: true };
  }
  const now = new Date();
  const { data: rows, error } = await supabaseAdmin
    .from("email_outbox")
    .select("id,dedupe_key,to_email,subject,body_text,body_html,attempts")
    .eq("status", "queued")
    .lte("next_attempt_at", now.toISOString())
    .order("created_at")
    .limit(limit);
  if (error) throw new Error(`Could not read the email queue: ${error.message}`);

  let sent = 0;
  let failed = 0;
  for (const row of rows) {
    const attempt = row.attempts + 1;
    const wait = BACKOFF_MINUTES[Math.min(row.attempts, BACKOFF_MINUTES.length - 1)] ?? 720;
    // Claim the row: a concurrent worker that read the same row will not match `attempts`.
    const claim = await supabaseAdmin
      .from("email_outbox")
      .update({ attempts: attempt, next_attempt_at: new Date(now.getTime() + wait * 60_000).toISOString() })
      .eq("id", row.id)
      .eq("status", "queued")
      .eq("attempts", row.attempts)
      .select("id");
    if (claim.error || claim.data.length === 0) continue;

    let failure: string | null = null;
    let providerId: string | null = null;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": row.dedupe_key.slice(0, 250),
        },
        body: JSON.stringify({
          from: cfg.from,
          to: [row.to_email],
          subject: row.subject,
          text: row.body_text,
          html: row.body_html,
        }),
      });
      const body = await res.text();
      if (!res.ok) failure = `Resend ${res.status}: ${body.slice(0, 300)}`;
      else {
        try {
          const parsed: unknown = JSON.parse(body);
          if (parsed && typeof parsed === "object" && "id" in parsed && typeof parsed.id === "string") {
            providerId = parsed.id;
          }
        } catch {
          providerId = null;
        }
        if (!providerId) failure = "Resend returned no message id; delivery was not confirmed.";
      }
    } catch (e) {
      failure = `Network error: ${e instanceof Error ? e.message : "unknown"}`;
    }

    if (failure) {
      failed++;
      console.error(`[email] ${row.id} attempt ${attempt} failed: ${failure}`);
      await supabaseAdmin
        .from("email_outbox")
        .update({ last_error: failure, status: attempt >= MAX_ATTEMPTS ? "failed" : "queued" })
        .eq("id", row.id);
    } else {
      sent++;
      await supabaseAdmin
        .from("email_outbox")
        .update({ status: "sent", sent_at: new Date().toISOString(), last_error: null, provider_message_id: providerId })
        .eq("id", row.id);
    }
  }
  return { sent, failed, notConfigured: false };
}

export async function emailStatus(dedupeKey: string): Promise<"sent" | "queued" | "failed" | "missing"> {
  const { data } = await supabaseAdmin.from("email_outbox").select("status").eq("dedupe_key", dedupeKey).maybeSingle();
  if (!data) return "missing";
  return data.status === "sent" ? "sent" : data.status === "failed" ? "failed" : "queued";
}
