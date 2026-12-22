import { createFileRoute } from "@tanstack/react-router";

import { hubAttributionSecret } from "@/lib/config.server";
import { HUB_BODY_LIMIT, hasUnknownHubField, hubAttributionBodySchema, hubCampaignRecord, verifyHubSignature } from "@/lib/hub-attribution.server";

// Foundation POSTs here (HMAC-signed) to register an opaque alias for the
// original utm_campaign before starting the central checkout. Only the alias
// is persisted — no donation/foundation/campaign name reaches this table.
export const Route = createFileRoute("/api/public/attribution/register")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const length = Number(request.headers.get("content-length") ?? 0);
        if (Number.isFinite(length) && length > HUB_BODY_LIMIT) {
          return Response.json({ ok: false, error: "payload_too_large" }, { status: 413 });
        }
        let rawText: string;
        try {
          rawText = await request.text();
        } catch {
          return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
        }
        if (new TextEncoder().encode(rawText).length > HUB_BODY_LIMIT) {
          return Response.json({ ok: false, error: "payload_too_large" }, { status: 413 });
        }
        let raw: unknown;
        try {
          raw = JSON.parse(rawText);
        } catch {
          return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
        }
        const secret = hubAttributionSecret();
        if (!secret) return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
        const verified = await verifyHubSignature(
          rawText,
          request.headers.get("x-hub-timestamp"),
          request.headers.get("x-hub-signature"),
          secret,
        );
        if (!verified.ok) return Response.json({ ok: false, error: `bad_signature:${verified.reason}` }, { status: 401 });
        const parsed = hubAttributionBodySchema.safeParse(raw);
        if (!parsed.success) {
          return Response.json({ ok: false, error: hasUnknownHubField(raw) ? "unknown_field" : "invalid_payload" }, { status: 400 });
        }
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const record = hubCampaignRecord(parsed.data);
          const { data: existing, error: selectError } = await supabaseAdmin
            .from("campaigns")
            .select("slug")
            .eq("slug", record.slug)
            .maybeSingle();
          if (selectError) return Response.json({ ok: false, error: "storage_unavailable" }, { status: 502 });
          if (existing) return Response.json({ ok: true, status: "already_registered" }, { status: 200 });
          const { error: insertError } = await supabaseAdmin.from("campaigns").insert(record);
          if (!insertError) return Response.json({ ok: true, status: "created" }, { status: 201 });
          if (insertError.code !== "23505") return Response.json({ ok: false, error: "storage_unavailable" }, { status: 502 });
          const { data: raced } = await supabaseAdmin.from("campaigns").select("slug").eq("slug", record.slug).maybeSingle();
          return raced
            ? Response.json({ ok: true, status: "already_registered" }, { status: 200 })
            : Response.json({ ok: false, error: "storage_unavailable" }, { status: 502 });
        } catch {
          return Response.json({ ok: false, error: "storage_unavailable" }, { status: 502 });
        }
      },
    },
  },
});
