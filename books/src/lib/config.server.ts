// Server-only configuration. Values are read per request and never returned to the browser;
// only the status codes below are.

export type PaymentProblem =
  | "stripe_key_missing"
  | "stripe_live_key_forbidden"
  | "stripe_key_invalid"
  | "webhook_secret_missing"
  | "site_url_missing";

export function siteUrl(): string | null {
  const raw = process.env["SITE_URL"] || process.env["LOVABLE_SITE_URL"] || "";
  if (!/^https:\/\/[^/\s]+$/.test(raw.replace(/\/+$/, ""))) return null;
  return raw.replace(/\/+$/, "");
}

export function classifyStripeKey(key: string | undefined): PaymentProblem | null {
  if (!key) return "stripe_key_missing";
  // Live keys are refused outright: this build only ever talks to Stripe's test mode.
  if (/^(sk|rk)_live_/.test(key)) return "stripe_live_key_forbidden";
  if (!/^(sk|rk)_test_[A-Za-z0-9]{10,}$/.test(key)) return "stripe_key_invalid";
  return null;
}

export function paymentConfig(): {
  ok: boolean;
  problems: PaymentProblem[];
  secretKey: string | null;
  webhookSecret: string | null;
  siteUrl: string | null;
} {
  const key = process.env["STRIPE_SECRET_KEY"];
  const webhook = process.env["STRIPE_WEBHOOK_SECRET"];
  const site = siteUrl();
  const problems: PaymentProblem[] = [];
  const keyProblem = classifyStripeKey(key);
  if (keyProblem) problems.push(keyProblem);
  if (!webhook || !webhook.startsWith("whsec_")) problems.push("webhook_secret_missing");
  if (!site) problems.push("site_url_missing");
  return {
    ok: problems.length === 0,
    problems,
    secretKey: keyProblem ? null : (key ?? null),
    webhookSecret: webhook && webhook.startsWith("whsec_") ? webhook : null,
    siteUrl: site,
  };
}

export type EmailProblem = "resend_key_missing" | "email_from_missing";

export function emailConfig(): { ok: boolean; problems: EmailProblem[]; apiKey: string | null; from: string | null } {
  const apiKey = process.env["RESEND_API_KEY"] || null;
  const from = process.env["EMAIL_FROM"] || null;
  const problems: EmailProblem[] = [];
  if (!apiKey) problems.push("resend_key_missing");
  if (!from || !/@/.test(from)) problems.push("email_from_missing");
  return { ok: problems.length === 0, problems, apiKey, from: problems.includes("email_from_missing") ? null : from };
}

export const PROBLEM_TEXT: Record<PaymentProblem | EmailProblem, string> = {
  stripe_key_missing: "No Stripe secret key is set (STRIPE_SECRET_KEY).",
  stripe_live_key_forbidden: "A live Stripe key is set. Live keys are refused; only test keys are accepted.",
  stripe_key_invalid: "STRIPE_SECRET_KEY is not a Stripe test key (sk_test_ or rk_test_).",
  webhook_secret_missing: "No Stripe webhook signing secret is set (STRIPE_WEBHOOK_SECRET).",
  site_url_missing: "The public address of the site is not set (SITE_URL, https).",
  resend_key_missing: "No Resend API key is set (RESEND_API_KEY).",
  email_from_missing: "No sender address is set (EMAIL_FROM).",
};

export function centralCheckoutKey(): string | null {
  const key = process.env["CENTRAL_CHECKOUT_KEY"] || "";
  return key.length >= 32 ? key : null;
}

export function hubAttributionSecret(): string | null {
  const secret = process.env["HUB_ATTRIBUTION_SECRET"] || "";
  return secret.length >= 32 ? secret : null;
}

export function publicStoreUrl(): string | null {
  const raw = (process.env["PUBLIC_STORE_URL"] || "").replace(/\/+$/, "");
  return /^https:\/\/[^/\s]+$/.test(raw) ? raw : null;
}

export function trackingConfig(): {
  ok: boolean;
  problems: string[];
  metaPixelId: string | null;
  metaCapiToken: string | null;
  utmifyToken: string | null;
  hashSecret: string | null;
} {
  const metaPixelId = process.env["META_PIXEL_ID"] || null;
  const metaCapiToken = process.env["META_CAPI_TOKEN"] || null;
  const utmifyToken = process.env["UTMIFY_API_TOKEN"] || null;
  const hashSecret = process.env["TRACKING_HASH_SECRET"] || null;
  const problems: string[] = [];
  if (!metaPixelId || !/^\d{10,20}$/.test(metaPixelId)) problems.push("meta_pixel_id");
  if (!metaCapiToken) problems.push("meta_capi_token");
  if (!utmifyToken) problems.push("utmify_token");
  if (!hashSecret || hashSecret.length < 32) problems.push("tracking_hash_secret");
  return { ok: problems.length === 0, problems, metaPixelId, metaCapiToken, utmifyToken, hashSecret };
}
