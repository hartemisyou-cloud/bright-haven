// Pure attribution helpers — no browser APIs, safe to import from server routes.

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "src",
  "sck",
  "fbclid",
  "gclid",
  "ttclid",
  "csid",
  "fbp",
  "fbc",
] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Partial<Record<AttributionKey, string>>;

const MAX_LEN = 200;
// Strip control chars and markup/quote characters; keep common UTM punctuation
// (spaces, commas, parentheses, &, =, #, etc.). Over-long values are capped, not dropped.
const UNSAFE_CHARS = /[\u0000-\u001f\u007f<>"'`\\[\]{}]/g;

// Full URLs are rejected outright so no dynamic field can leak a landing/campaign URL.
// Matches anywhere in the value (not just at the start), so prefixed or space-padded
// values like "src https://example.com" are rejected too. Plain UTM text is unaffected.
const LOOKS_LIKE_URL = /([a-z][a-z0-9+.-]*:\/\/)|(\/\/)|(www\.)|(%3a%2f%2f)/i;

// Truncate without splitting a surrogate pair: if the cap lands between a high
// surrogate and its low surrogate, drop the dangling high surrogate. Lone
// surrogates already present in the input are removed so the result is always
// well-formed (safe for JSON/UTF-8 downstream).
function truncateWellFormed(s: string, max: number = MAX_LEN): string {
  const t = s.slice(0, max);
  let out = "";
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      const n = t.charCodeAt(i + 1);
      if (n >= 0xdc00 && n <= 0xdfff) {
        out += t[i] + t[i + 1];
        i++;
      } else {
        out += ""; // lone high surrogate (incl. one dangling at the cap)
      }
    } else if (c >= 0xdc00 && c <= 0xdfff) {
      out += ""; // lone low surrogate
    } else {
      out += t[i];
    }
  }
  return out;
}

// Reject unresolved ad-platform templates BEFORE removing markup or truncating.
// Exact legacy tokens only: normal names containing these words remain valid.
const LEGACY_MACRO = /^(?:campaign\.(?:name|id)|adset\.(?:name|id)|ad\.(?:name|id)|placement)$/i;
export function isUnresolvedAttribution(v: unknown): boolean {
  return typeof v === "string" && (
    /\{\{|\}\}/.test(v) || v.split("|").some((part) => LEGACY_MACRO.test(part.trim()))
  );
}

export function cleanAttributionValue(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  if (isUnresolvedAttribution(v)) return undefined;
  const t = truncateWellFormed(v.replace(UNSAFE_CHARS, "").trim()).trim();
  if (!t || LOOKS_LIKE_URL.test(t)) return undefined;
  return t;
}

// fbc is an opaque Meta click identifier: truncating it corrupts attribution.
// Allowed up to the 500-char checkout context limit; anything longer is omitted.
export const FBC_MAX_LEN = 500;

const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

/**
 * fbc is opaque: returned exactly as given (outer whitespace trimmed) or omitted.
 * Never strips inner characters or truncates — any unsafe char, lone surrogate,
 * URL-looking value or length > FBC_MAX_LEN means the value is dropped.
 */
export function cleanFbcValue(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  if (!t || t.length > FBC_MAX_LEN) return undefined;
  UNSAFE_CHARS.lastIndex = 0;
  if (UNSAFE_CHARS.test(t) || LONE_SURROGATE.test(t) || LOOKS_LIKE_URL.test(t)) return undefined;
  return t;
}

const FBC_SHAPE = /^(fb\.\d+\.\d+\.)(.+)$/;
const LEGACY_CAP = 200;

/**
 * Resolve an fbc against a known fbclid, repairing values cut by the old
 * 200-char cap. The original "fb.<sub>.<timestamp>." prefix is preserved; only
 * the click suffix is completed, and only when it is a strict prefix of a
 * complete fbclid. Unrecoverable cut values are omitted. An fbc for a
 * different click is returned unchanged (existing attribution behaviour).
 */
export function resolveFbc(
  fbc: unknown,
  fbclid?: string,
  fbclidComplete: boolean = (fbclid?.length ?? 0) < LEGACY_CAP,
): string | undefined {
  const c = cleanFbcValue(fbc);
  if (!c || !fbclid) return c;
  const m = FBC_SHAPE.exec(c);
  if (!m || m[2] === fbclid) return c;
  const cut = c.length === LEGACY_CAP && m[2].length < fbclid.length && fbclid.startsWith(m[2]);
  if (!cut) return c;
  return fbclidComplete ? cleanFbcValue(m[1] + fbclid) : undefined;
}

/** Meta fbc format: fb.1.<timestamp_ms>.<fbclid> */
export function buildFbc(fbclid: string, timestampMs: number): string {
  return `fb.1.${timestampMs}.${fbclid}`;
}
