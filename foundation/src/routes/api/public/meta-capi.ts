import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { cleanFbcValue } from "@/lib/attribution-core";
import { clientIpFrom } from "@/lib/hub-attribution";

const GRAPH_VERSION = "v21.0";
const EXPECTED_PIXEL_ID = "1152582120494215"; // must match the browser Pixel and the central hub
const TIMEOUT_MS = 8000;

// Funnel events only. Purchase/Donate are NEVER accepted here: the central hub
// is the exclusive emitter of confirmed purchases (from the central checkout).
const ALLOWED_EVENTS = new Set([
  "PageView",
  "ViewContent",
  "Search",
  "InitiateCheckout",
  "AddPaymentInfo",
  "Lead",
  "Contact",
  "CompleteRegistration",
]);

const SITE_HOSTS = new Set(["brighthavenfoundation.org", "www.brighthavenfoundation.org", "mrs-care.org", "www.mrs-care.org", "heartunitedfoundation.org", "www.heartunitedfoundation.org"]);

/** event_source_url must be an http(s) page on this site (or the serving host, e.g. preview). */
function isOwnPageUrl(raw: string, requestHost: string | null): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    return SITE_HOSTS.has(u.hostname) || (!!requestHost && u.host === requestHost);
  } catch {
    return false;
  }
}

const payloadSchema = z.object({
  eventName: z.string().min(1).max(64),
  eventId: z.string().min(1).max(120),
  eventSourceUrl: z.string().url().max(2048),
  fbp: z.string().max(200).optional(),
  // Invalid/oversized fbc is omitted before validation, never rejects the event.
  fbc: z.preprocess((v) => cleanFbcValue(v), z.string().optional()),
  customData: z.record(z.string(), z.unknown()).optional(),
  userData: z
    .object({
      email: z.string().max(200).optional(),
      firstName: z.string().max(100).optional(),
      lastName: z.string().max(100).optional(),
      phone: z.string().max(40).optional(),
    })
    .optional(),
});

// Only neutral commerce fields reach Meta; anything else (titles, categories,
// free text that could reveal health data) is dropped server-side.
const CMP_RE = /^cmp_[0-9a-f]{32}$/;
export function sanitizeCustomData(raw: Record<string, unknown> | undefined) {
  const out: Record<string, unknown> = {};
  if (!raw) return out;
  if (typeof raw.value === "number" && Number.isFinite(raw.value) && raw.value >= 0 && raw.value <= 1_000_000) {
    out.value = raw.value;
  }
  if (raw.currency === "USD") out.currency = "USD";
  if (raw.content_type === "product") out.content_type = "product";
  if (Array.isArray(raw.content_ids)) {
    const ids = raw.content_ids.filter((x): x is string => typeof x === "string" && CMP_RE.test(x)).slice(0, 5);
    if (ids.length) out.content_ids = ids;
  }
  if (Number.isInteger(raw.num_items) && (raw.num_items as number) >= 1 && (raw.num_items as number) <= 10) {
    out.num_items = raw.num_items;
  }
  return out;
}

async function sha256(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashNormalized(value?: string) {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return undefined;
  return sha256(normalized);
}

export const Route = createFileRoute("/api/public/meta-capi")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const pixelId = process.env.META_PIXEL_ID;
        const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
        if (!pixelId || !accessToken) {
          return Response.json({ ok: false, error: "not_configured" }, { status: 200 });
        }

        let parsed;
        try {
          parsed = payloadSchema.parse(await request.json());
        } catch {
          return Response.json({ ok: false, error: "invalid_payload" }, { status: 400 });
        }
        if (!ALLOWED_EVENTS.has(parsed.eventName)) {
          return Response.json({ ok: false, error: "event_not_allowed" }, { status: 400 });
        }
        if (!isOwnPageUrl(parsed.eventSourceUrl, new URL(request.url).host)) {
          return Response.json({ ok: false, error: "invalid_source" }, { status: 400 });
        }
        if (pixelId !== EXPECTED_PIXEL_ID) {
          console.warn("[meta-capi] META_PIXEL_ID differs from the browser Pixel; check configuration");
        }

        const headers = request.headers;
        // Same trusted, validated source as the checkout bridge. cf-connecting-ip
        // is NOT trusted: on Vercel it is a client-forgeable pass-through header.
        const clientIp = clientIpFrom(headers);

        const user_data: Record<string, unknown> = {};
        if (parsed.fbp) user_data.fbp = parsed.fbp;
        if (parsed.fbc) user_data.fbc = parsed.fbc;
        if (clientIp) user_data.client_ip_address = clientIp;
        const ua = headers.get("user-agent");
        if (ua) user_data.client_user_agent = ua;

        const em = await hashNormalized(parsed.userData?.email);
        if (em) user_data.em = [em];
        const fn = await hashNormalized(parsed.userData?.firstName);
        if (fn) user_data.fn = [fn];
        const ln = await hashNormalized(parsed.userData?.lastName);
        if (ln) user_data.ln = [ln];
        const rawPhone = parsed.userData?.phone?.replace(/\D/g, "");
        const ph = rawPhone ? await sha256(rawPhone) : undefined;
        if (ph) user_data.ph = [ph];

        const body = {
          data: [
            {
              event_name: parsed.eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: parsed.eventId,
              event_source_url: parsed.eventSourceUrl,
              action_source: "website",
              user_data,
              custom_data: sanitizeCustomData(parsed.customData),
            },
          ],
        };

        try {
          // Token goes in the JSON body, never in the URL (keeps it out of logs).
          const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...body, access_token: accessToken }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
          });
          const json = (await res.json().catch(() => ({}))) as {
            events_received?: number;
            error?: { code?: number; type?: string };
          };
          if (!res.ok || json.events_received !== 1) {
            // Sanitized: status + error code/type only (no token, no PII, no body echo).
            console.error("[meta-capi] rejected", res.status, json.error?.code ?? "", json.error?.type ?? "");
            return Response.json({ ok: false }, { status: 200 });
          }
          return Response.json({ ok: true });
        } catch (err) {
          console.error("[meta-capi] request failed", err instanceof Error ? err.name : "unknown");
          return Response.json({ ok: false }, { status: 200 });
        }
      },
    },
  },
});
