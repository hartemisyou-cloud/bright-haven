// Bright Haven Books — campaign checkout rules (pure, client-safe).
// The foundation site starts a checkout here; Stripe must only ever see a book
// purchase from this bookstore. No donation / foundation / campaign names go
// to Stripe: the opaque alias is the only campaign token kept in metadata.
import { z } from "zod";
import { CONSENT_VERSION } from "./consent";

export const CAMPAIGN_BODY_LIMIT = 16384;
export const CAMPAIGN_RATE_LIMIT = 10;
export const CAMPAIGN_RATE_WINDOW_SECONDS = 600;
export const FOUNDATION_ORIGINS = ["https://brighthavenfoundation.org", "https://www.brighthavenfoundation.org"];
export const STORE_PREVIEW_ORIGIN = "https://47e88f2e-57c0-44b7-b748-d858bfe6181a.lovable.app";

const text = (max: number) => z.string().max(max).transform((v) => v.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max));

export const campaignAttributionSchema = z
  .object({
    utm_source: text(240).optional(),
    utm_medium: text(240).optional(),
    utm_campaign: text(240).optional(),
    utm_content: text(240).optional(),
    utm_term: text(240).optional(),
    utm_id: text(240).optional(),
    src: text(240).optional(),
    sck: text(240).optional(),
    csid: text(240).optional(),
    fbclid: text(300).optional(),
    fbc: text(300).optional(),
    fbp: text(300).optional(),
    ref: text(300).optional(),
    campaign_id: text(120).optional(),
    adset_id: text(120).optional(),
    ad_id: text(120).optional(),
    campaign_title: text(200).optional(),
    page_url: text(500).optional(),
  })
  .strict();

export type CampaignAttribution = z.infer<typeof campaignAttributionSchema>;

export const advertisingConsentSchema = z
  .object({
    granted: z.boolean(),
    noticeVersion: z.string().max(40),
    decidedAt: z.string().max(40).optional(),
    choiceId: z.string().max(80).optional(),
    withdrawnAt: z.string().max(40).optional(),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (v.granted && (!v.decidedAt || !v.choiceId)) {
      ctx.addIssue({ code: "custom", message: "granted consent needs decidedAt and choiceId", path: ["granted"] });
    }
    if (v.granted && v.withdrawnAt) {
      ctx.addIssue({ code: "custom", message: "granted consent cannot be withdrawn", path: ["withdrawnAt"] });
    }
  });

export type AdvertisingConsent = z.infer<typeof advertisingConsentSchema>;

export function hasAdvertisingPermission(c: unknown): c is AdvertisingConsent {
  const parsed = advertisingConsentSchema.safeParse(c);
  return parsed.success && parsed.data.granted && !parsed.data.withdrawnAt;
}

export const campaignTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{40,80}$/);

export function makePublicToken(random: () => number = Math.random): string {
  const bytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) bytes[i] = Math.floor(random() * 256);
  return Buffer.from(bytes).toString("base64url");
}

export async function hashIdentifier(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value.toLowerCase().trim()));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function sanitizeAttribution(input: unknown): CampaignAttribution | null {
  const parsed = campaignAttributionSchema.safeParse(input);
  return parsed.success ? parsed.data : null;
}

export function isAllowedCampaignOrigin(origin: string): boolean {
  try {
    const u = new URL(origin);
    if (u.protocol !== "https:" || u.username || u.password) return false;
    if (u.pathname !== "/" && u.pathname !== "") return false;
    return FOUNDATION_ORIGINS.includes(u.origin) || u.origin === STORE_PREVIEW_ORIGIN;
  } catch {
    return false;
  }
}

/** The opaque alias is stored as the campaign slug (underscores -> dashes). */
export function aliasToSlug(alias: string | undefined): string {
  if (!alias) return "general";
  const slug = alias.replace(/_/g, "-").toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 80);
  return /^[a-z0-9][a-z0-9-]{0,79}$/.test(slug) ? slug : "general";
}

export function campaignDisclosure(): { title: string; body: string; cta: string } {
  return {
    title: "A purchase, not a donation",
    body: "This checkout is a one-time purchase of a digital book from Bright Haven Books. It is not a donation and is not processed by any foundation.",
    cta: "Buy eBook and support Bright Haven",
  };
}

/** JSON body accepted from the foundation for POST /api/public/checkout/start. */
export const centralCheckoutStartSchema = z
  .object({
    idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{16,128}$/),
    lines: z.array(z.object({ sku: z.string().regex(/^(?:RF-(?:K\d{2}|\d{3})|MRS-TICKET-(?:20|30|50|100|250|500))$/), quantity: z.number().int().min(1).max(1) })).min(1).max(1),
    context: z
      .object({
        amount_cents: z.number().int().min(2000).max(50000),
        currency: z.literal("usd"),
        cancel_url: z.string().url().max(1000),
        client_ip_address: z.string().max(64).optional(),
        client_user_agent: z.string().max(500).optional(),
        landing_page: z.string().url().max(1000).optional(),
        utm_source: text(240).optional(),
        utm_medium: text(240).optional(),
        utm_campaign: text(240).optional(),
        utm_content: text(240).optional(),
        utm_term: text(240).optional(),
        utm_id: text(240).optional(),
        src: text(240).optional(),
        sck: text(240).optional(),
        csid: text(240).optional(),
        fbclid: text(300).optional(),
        gclid: text(300).optional(),
        ttclid: text(300).optional(),
        fbp: text(300).optional(),
        fbc: text(300).optional(),
      })
      .strict(),
  })
  .strict();

export type CentralCheckoutStart = z.infer<typeof centralCheckoutStartSchema>;

export function consentFromPolicies(policyVersions: Record<string, number>): {
  record: { version: string; immediate: string; acknowledgement: string; acceptedAt: string; policyVersions: Record<string, number> };
  termsVersion: string | null;
  snapshotHashInput: unknown;
} {
  const now = new Date().toISOString();
  return {
    record: {
      version: CONSENT_VERSION,
      immediate: "I ask Bright Haven to make my digital books available immediately after payment is confirmed, before the 14-day withdrawal period has ended.",
      acknowledgement:
        "I understand that, if I am a consumer in the EU or the UK, starting to download a title may cause me to lose my 14-day right of withdrawal for that title only, and only where the applicable law permits and its conditions are met. Titles I have not downloaded are not affected, and a library link alone does not end that right. My other statutory rights are not affected.",
      acceptedAt: now,
      policyVersions,
    },
    termsVersion: policyVersions["terms-of-sale"] ? String(policyVersions["terms-of-sale"]) : null,
    snapshotHashInput: { version: CONSENT_VERSION, policyVersions },
  };
}

export async function sha256Hex(input: unknown): Promise<string> {
  const data = new TextEncoder().encode(typeof input === "string" ? input : JSON.stringify(input));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function campaignTicketFromSku(sku: string): number | null {
  const map: Record<string, number> = {
    "RF-001": 2000, "RF-002": 3000, "RF-003": 5000, "RF-004": 10000,
    "RF-K01": 25000, "RF-K04": 50000,
    "MRS-TICKET-20": 2000, "MRS-TICKET-30": 3000, "MRS-TICKET-50": 5000,
    "MRS-TICKET-100": 10000, "MRS-TICKET-250": 25000, "MRS-TICKET-500": 50000,
  };
  return map[sku] ?? null;
}
