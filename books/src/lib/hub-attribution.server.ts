// Server-only hub for foundation attribution. The foundation registers the
// original utm_campaign under an opaque alias before starting checkout; this
// hub only ever stores that alias (slug/title), never a donation/foundation
// name, so the campaign token stays opaque for Stripe. Signature mirrors the
// foundation: X-Hub-Timestamp (unix seconds) + X-Hub-Signature: v1=<hmacHex>
// over `${timestamp}.${rawBody}`.
import { z } from "zod";

import { CAMPAIGN_BODY_LIMIT, aliasToSlug } from "./campaign-rules";

export const HUB_BODY_LIMIT = CAMPAIGN_BODY_LIMIT;
export const HUB_TIMESTAMP_WINDOW_MS = 300_000;
export const HUB_ALIAS_RE = /^vets-for-vets(_[0-9a-f]{32})?$/i;

const encoder = new TextEncoder();

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export type HubSignatureResult = { ok: true } | { ok: false; reason: "missing" | "malformed" | "stale" | "mismatch" };

export async function verifyHubSignature(
  rawBody: string,
  timestampHeader: string | null,
  signatureHeader: string | null,
  secret: string,
  nowMs: number = Date.now(),
): Promise<HubSignatureResult> {
  if (!timestampHeader || !signatureHeader) return { ok: false, reason: "missing" };
  const match = /^v1=([0-9a-f]{64})$/i.exec(signatureHeader.trim());
  if (!/^\d+$/.test(timestampHeader.trim()) || !match) return { ok: false, reason: "malformed" };
  const timestamp = timestampHeader.trim();
  if (Math.abs(nowMs - Number(timestamp) * 1000) > HUB_TIMESTAMP_WINDOW_MS) return { ok: false, reason: "stale" };
  const expected = await hmacHex(secret, `${timestamp}.${rawBody}`);
  return timingSafeEqual(match[1].toLowerCase(), expected.toLowerCase()) ? { ok: true } : { ok: false, reason: "mismatch" };
}

function validLandingPage(value: string): boolean {
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0020\u007f]/.test(value)) return false;
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password || u.port) return false;
    return !u.pathname.includes("@");
  } catch {
    return false;
  }
}

export const hubAttributionBodySchema = z
  .object({
    order_id: z.string().min(1).max(128),
    alias: z.string().regex(HUB_ALIAS_RE),
    amount: z.number().int().min(2000).max(50000),
    currency: z.literal("usd"),
    utm_campaign: z.string().max(240).nullable(),
    client_ip_address: z.string().min(1).max(64).optional(),
    client_user_agent: z.string().min(1).max(512).optional(),
    landing_page: z.string().max(2048).refine(validLandingPage).optional(),
  })
  .strict();

export type HubAttributionBody = z.infer<typeof hubAttributionBodySchema>;

const KNOWN_FIELDS = new Set([
  "order_id",
  "alias",
  "amount",
  "currency",
  "utm_campaign",
  "client_ip_address",
  "client_user_agent",
  "landing_page",
]);

/** True when the body carries a field the hub does not know (legacy fallback trigger). */
export function hasUnknownHubField(body: unknown): boolean {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return false;
  return Object.keys(body).some((key) => !KNOWN_FIELDS.has(key));
}

/** Row stored for a registered alias: slug from the alias, title is the alias itself. */
export function hubCampaignRecord(body: HubAttributionBody): { slug: string; title: string } {
  return { slug: aliasToSlug(body.alias), title: body.alias };
}
