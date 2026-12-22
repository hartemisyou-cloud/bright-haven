// Server-only bridge to the central hub: registers the original utm_campaign
// under an opaque alias BEFORE the central checkout is started.
// Never log the original value or the secret.

export const DEFAULT_HUB_ORIGIN = "https://stripe-heartbeat.lovable.app";
export const HUB_REGISTER_PATH = "/api/public/attribution/register";
export const ALIAS_PREFIX = "vets-for-vets";
const ALIAS_RE = /^vets-for-vets(_[0-9a-f]{32})?$/i;
import { isUnresolvedAttribution } from "./attribution-core";

const ATTEMPT_TIMEOUT_MS = 3000;
const MAX_ATTEMPTS = 3;
export const CONTEXT_TIMEOUT_MS = 1000;
const BACKOFF_MS = 150;

export function newAlias(): string {
  return `${ALIAS_PREFIX}_${crypto.randomUUID().replace(/-/g, "")}`;
}

/** Raw-value checks that must run before generic sanitizing strips braces. */
export function isRegistrableCampaign(raw: unknown, cleaned: string | undefined): cleaned is string {
  if (typeof raw !== "string" || !cleaned) return false;
  if (isUnresolvedAttribution(raw) || isUnresolvedAttribution(cleaned)) return false;
  if (ALIAS_RE.test(cleaned.trim())) return false;
  return true;
}

/** Returns the register URL or null when HUB_ATTRIBUTION_URL is not a bare HTTPS origin. */
export function resolveRegisterUrl(override: string | undefined): string | null {
  if (!override) return DEFAULT_HUB_ORIGIN + HUB_REGISTER_PATH;
  let u: URL;
  try {
    u = new URL(override);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash) return null;
  if (u.pathname !== "/" && u.pathname !== "") return null;
  return u.origin + HUB_REGISTER_PATH;
}

async function hmacHex(secret: string, msg: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Optional private visitor context; only valid values are ever sent. */
export type ClientContext = {
  client_ip_address?: string;
  client_user_agent?: string;
  landing_page?: string;
};

export type RegisterInput = {
  orderId: string;
  alias: string;
  amountCents: number;
  utmCampaign: string | null;
} & ClientContext;

const IPV4_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

export function cleanIp(v: string | null | undefined): string | undefined {
  const s = v?.trim();
  if (!s || s.length > 45) return undefined;
  if (IPV4_RE.test(s)) return s;
  if (!s.includes(":") || !/^[0-9a-fA-F:.]+$/.test(s)) return undefined;
  try {
    new URL(`http://[${s}]/`); // validates IPv6 syntax
    return s;
  } catch {
    return undefined;
  }
}

export function cleanUserAgent(v: string | null | undefined): string | undefined {
  if (!v) return undefined;
  const s = v.trim();
  // eslint-disable-next-line no-control-regex
  if (!s || s.length > 512 || /[\u0000-\u001f\u007f]/.test(s)) return undefined;
  return s;
}

const LANDING_HOSTS = new Set([
  "mrs-care.org",
  "www.mrs-care.org",
  "heartunitedfoundation.org",
  "www.heartunitedfoundation.org",
  "brighthavenfoundation.org",
  "www.brighthavenfoundation.org",
]);

export function cleanLandingPage(v: string | null | undefined): string | undefined {
  if (!v) return undefined;
  // Match the hub's strict check: no control chars/whitespace anywhere.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0020\u007f]/.test(v)) return undefined;
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return undefined;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return undefined;
  if (!LANDING_HOSTS.has(u.hostname)) return undefined;
  if (u.pathname.includes("@")) return undefined; // literal '@' in path rejected by hub
  const out = u.origin + u.pathname; // query/hash dropped
  return out.length <= 2048 ? out : undefined;
}

/**
 * Visitor context from platform headers. On Vercel, x-vercel-forwarded-for / x-real-ip / x-forwarded-for
 * are set by the edge (client-supplied values are overwritten). landing_page is
 * the cleaned Referer of the checkout POST (the campaign page).
 */
/** Validated visitor IP (IPv4 or native IPv6, never converted) from Vercel edge headers only. */
export function clientIpFrom(headers: Headers): string | undefined {
  return (
    cleanIp(headers.get("x-vercel-forwarded-for")?.split(",")[0]) ??
    cleanIp(headers.get("x-real-ip")) ??
    cleanIp(headers.get("x-forwarded-for")?.split(",")[0])
  );
}

export function clientContextFrom(headers: Headers): ClientContext {
  const ctx: ClientContext = {};
  // Vercel-set headers first (client-supplied copies are overwritten by the edge).
  const ip = clientIpFrom(headers);
  if (ip) ctx.client_ip_address = ip;
  const ua = cleanUserAgent(headers.get("user-agent"));
  if (ua) ctx.client_user_agent = ua;
  const lp = cleanLandingPage(headers.get("referer"));
  if (lp) ctx.landing_page = lp;
  return ctx;
}

export type RegisterResult = { ok: true } | { ok: false; reason: "config" | "rejected" | "unavailable" };

export async function registerAttribution(input: RegisterInput): Promise<RegisterResult> {
  const secret = process.env["HUB_ATTRIBUTION_SECRET"];
  const url = resolveRegisterUrl(process.env["HUB_ATTRIBUTION_URL"]);
  if (!secret || secret.length < 32 || !url) {
    console.error("hub attribution: not configured", { hasSecret: !!secret, secretLongEnough: !!secret && secret.length >= 32, urlValid: !!url });
    return { ok: false, reason: "config" };
  }
  // Exact contract core, serialized once and reused on every retry. Optional
  // context keys are added only when valid; empty context = legacy body.
  const core = {
    order_id: input.orderId,
    alias: input.alias,
    amount: input.amountCents,
    currency: "usd",
    utm_campaign: input.utmCampaign,
  };
  const body: Record<string, string | number | null> = { ...core };
  const ip = cleanIp(input.client_ip_address);
  if (ip) body.client_ip_address = ip;
  const ua = cleanUserAgent(input.client_user_agent);
  if (ua) body.client_user_agent = ua;
  const lp = cleanLandingPage(input.landing_page);
  if (lp) body.landing_page = lp;
  let rawBody = JSON.stringify(body);
  const hasContext = Object.keys(body).length > Object.keys(core).length;
  const contextOnly = input.utmCampaign === null;
  if (contextOnly && !hasContext) return { ok: false, reason: "rejected" };
  let legacyFallbackUsed = false;

  const maxAttempts = contextOnly ? 1 : MAX_ATTEMPTS;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const ts = String(Math.floor(Date.now() / 1000));
    const sig = await hmacHex(secret, `${ts}.${rawBody}`);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), contextOnly ? CONTEXT_TIMEOUT_MS : ATTEMPT_TIMEOUT_MS);
    let status = 0;
    let errorBody = null as { ok?: unknown; error?: unknown } | null;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Hub-Timestamp": ts, "X-Hub-Signature": `v1=${sig}` },
        body: rawBody,
        signal: ctrl.signal,
      });
      status = res.status;
      if (status === 200 || status === 201) {
        const j = (await res.json().catch(() => null)) as { ok?: unknown; status?: unknown } | null;
        const expected = status === 201 ? "created" : "already_registered";
        if (j?.ok === true && j.status === expected) return { ok: true };
        console.error("hub attribution: unexpected success body", { status });
        return { ok: false, reason: "rejected" };
      }
      if (status === 400) errorBody = (await res.json().catch(() => null)) as typeof errorBody;
    } catch {
      status = 0; // network error / timeout
    } finally {
      clearTimeout(timer);
    }
    // Rollout safety: a hub that doesn't know the optional context yet answers
    // exactly 400 {ok:false,error:"unknown_field"}. Retry ONCE with the same
    // core (fresh timestamp/HMAC), without the optional fields. Nothing else
    // ever triggers this fallback.
    if (
      status === 400 &&
      !contextOnly &&
      hasContext &&
      !legacyFallbackUsed &&
      errorBody?.ok === false &&
      errorBody.error === "unknown_field"
    ) {
      legacyFallbackUsed = true;
      rawBody = JSON.stringify(core);
      attempt--; // the fallback does not consume a transient retry
      continue;
    }
    const transient = status === 0 || status === 408 || status === 429 || status >= 500;
    if (!transient) {
      console.error("hub attribution: rejected", { status });
      return { ok: false, reason: "rejected" };
    }
    console.error("hub attribution: transient failure", { status, attempt });
    if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, BACKOFF_MS * attempt));
  }
  return { ok: false, reason: "unavailable" };
}
