// Marketing attribution (current URL wins, stored values as fallback). Allowlisted query params only — never the
// full URL, and never donor name/email/message or other personal data.
// Browser-only storage lives here; pure helpers are in attribution-core.ts.
import { getSessionId } from "@/lib/presence";
import {
  ATTRIBUTION_KEYS,
  buildFbc,
  cleanAttributionValue,
  cleanFbcValue,
  resolveFbc,
  type Attribution,
} from "@/lib/attribution-core";

export { ATTRIBUTION_KEYS, cleanAttributionValue };
export type { Attribution, AttributionKey } from "@/lib/attribution-core";

const STORAGE_KEY = "hu_first_touch_v1";
const VERSION_KEY = "__huVersion";

function validVersion(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER;
}

declare global {
  interface Window { __huAttribution?: Attribution; __huAttributionVersion?: number }
}

// Per-browser memory is authoritative once initialized, including deletions.
// No visitor state is initialized or read during SSR.
function persist(value: Attribution) {
  if (typeof window === "undefined") return;
  window.__huAttribution = { ...value }; // before JSON or either storage can fail
  const previous = window.__huAttributionVersion;
  const clock = Date.now();
  const version = Math.max(validVersion(previous) ? previous + 1 : 1, validVersion(clock) ? clock : 0);
  window.__huAttributionVersion = version;
  for (const storage of [() => localStorage, () => sessionStorage]) {
    try { storage().setItem(STORAGE_KEY, JSON.stringify({ ...value, [VERSION_KEY]: version })); } catch { /* optional persistence */ }
  }
}

function readCookie(name: string): string | undefined {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
    return m ? decodeURIComponent(m[1]) : undefined;
  } catch {
    return undefined;
  }
}

function read(): Attribution {
  if (typeof window === "undefined") return {};
  if (window.__huAttribution) return { ...window.__huAttribution };
  let value: Attribution = {};
  let newest = -1;
  // Read both: either may be stale after a partial write failure. Equal versions
  // prefer this tab, and empty versioned snapshots preserve deleted keys.
  for (const storage of [() => sessionStorage, () => localStorage]) {
    try {
      const raw = storage().getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;
      const record = parsed as Record<string, unknown>;
      const version = Object.prototype.hasOwnProperty.call(record, VERSION_KEY) ? record[VERSION_KEY] : 0;
      if (!validVersion(version) || version <= newest) continue;
      const candidateValue: Attribution = {};
      for (const key of ATTRIBUTION_KEYS) {
        const candidate = record[key];
        const cleaned = key === "fbc" ? cleanFbcValue(candidate) : cleanAttributionValue(candidate);
        if (cleaned) candidateValue[key] = cleaned;
      }
      value = candidateValue;
      newest = version;
    } catch { /* fall through to the other storage */ }
  }
  const previous = window.__huAttributionVersion;
  window.__huAttributionVersion = Math.max(validVersion(previous) ? previous : 0, newest);
  window.__huAttribution = { ...value };
  return value;
}

/**
 * Values present in the current URL win and replace stored ones; stored values
 * are kept only as fallback for keys absent from the URL.
 */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const stored = read();
    const cur = currentClickFbc(); // resolve against previous click before updating memory
    for (const key of ATTRIBUTION_KEYS) {
      if (!params.has(key)) continue;
      const value =
        key === "fbc" ? cleanFbcValue(params.get(key)) : cleanAttributionValue(params.get(key));
      if (stored[key] !== value) {
        if (key === "fbclid") delete stored.fbc; // re-derive for the new click
        if (value) stored[key] = value;
        else delete stored[key]; // explicit invalid URL key never falls back to a stale campaign
      }
    }
    if (cur.handled) {
      // Current URL click decides fbc (new click → new fbc; same click → kept).
      if (cur.fbc !== stored.fbc) {
        if (cur.fbc) stored.fbc = cur.fbc;
        else delete stored.fbc;
      }
    } else {
      // Legacy fbc cut by the old 200-char cap: complete the suffix keeping the
      // original prefix/timestamp, or drop it when unrecoverable. Never re-derived
      // afterwards (derivation below requires a complete fbclid, which a failed
      // repair lacks).
      if (stored.fbc) {
        const fixed = resolveFbc(stored.fbc, stored.fbclid);
        if (fixed !== stored.fbc) {
          if (fixed) stored.fbc = fixed;
          else delete stored.fbc;
        }
      }
      // Derive fbc from a first-touch fbclid when Meta's _fbc cookie is absent.
      // fbclid at the 200 cap may itself be cut; never derive fbc from it.
      if (!stored.fbc && !readCookie("_fbc") && stored.fbclid && stored.fbclid.length < 200) {
        const fbc = cleanFbcValue(buildFbc(stored.fbclid, Date.now()));
        if (fbc) {
          stored.fbc = fbc;
        }
      }
    }
    persist(stored);
  } catch {
    /* attribution must never break the UI */
  }
}

// Real fbclids are URL-safe base64-like tokens.
const FBCLID_SAFE = /^[A-Za-z0-9_-]+$/;
const FBC_COOKIE_MAX_AGE = 60 * 60 * 24 * 90;

function fbcClick(fbc: string): string | undefined {
  return /^fb\.\d+\.\d+\.(.+)$/.exec(fbc)?.[1];
}

/**
 * Shared fbc resolution for the click in the CURRENT URL (used by attribution
 * and the Meta helper so checkout and events carry the same value).
 * - No fbclid in the URL → { handled: false } (callers keep their fallback).
 * - Same click as the cookie/stored fbc → that value (original timestamp; legacy
 *   200-cut values repaired keeping their prefix).
 * - New click → fresh fbc with the current timestamp, persisted to _fbc.
 * - Unsafe fbclid or fbc over the limit → omitted; a previous click is never
 *   used to represent the new one.
 */
export function currentClickFbc(): { handled: false } | { handled: true; fbc?: string } {
  if (typeof window === "undefined") return { handled: false };
  let fbclid: string | undefined;
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("fbclid")) return { handled: false };
    fbclid = params.get("fbclid")?.trim() || undefined;
  } catch {
    return { handled: false };
  }
  if (!fbclid) return { handled: true };
  if (!FBCLID_SAFE.test(fbclid)) return { handled: true };
  const cookie = readCookie("_fbc");
  for (const candidate of [cookie, read().fbc]) {
    const r = resolveFbc(candidate, fbclid, true);
    if (r && fbcClick(r) === fbclid) {
      if (r !== cookie) writeFbcCookie(r);
      return { handled: true, fbc: r };
    }
  }
  const fresh = cleanFbcValue(buildFbc(fbclid, Date.now()));
  if (fresh) writeFbcCookie(fresh);
  return { handled: true, fbc: fresh };
}

function writeFbcCookie(v: string) {
  try {
    document.cookie = `_fbc=${v}; path=/; max-age=${FBC_COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch {
    /* ignore */
  }
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  try {
    captureAttribution();
    return collect();
  } catch {
    return {};
  }
}

function collect(): Attribution {
  const out: Attribution = {};
  const stored = read();
  let params: URLSearchParams | null = null;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    params = null;
  }
  for (const key of ATTRIBUTION_KEYS) {
    if (key === "fbp" || key === "fbc") continue;
    const v = cleanAttributionValue(params?.has(key) ? params.get(key) : stored[key]);
    if (v) out[key] = v;
  }
  // Meta cookies: current cookie wins; fbc falls back to the derived value.
  const fbp = cleanAttributionValue(params?.has("fbp") ? params.get("fbp") : readCookie("_fbp") ?? stored.fbp);
  if (fbp) out.fbp = fbp;
  const cur = currentClickFbc();
  // Without a click in the URL: cookie, then stored; legacy cut values are
  // repaired only against a matching complete stored fbclid.
  const fbc = cur.handled
    ? cur.fbc
    : params?.has("fbc") ? cleanFbcValue(params.get("fbc"))
      : resolveFbc(readCookie("_fbc"), stored.fbclid) ?? resolveFbc(stored.fbc, stored.fbclid);
  if (fbc) out.fbc = fbc;
  if (!out.csid) {
    try {
      const csid = cleanAttributionValue(getSessionId());
      if (csid) out.csid = csid;
    } catch {
      /* ignore */
    }
  }
  return out;
}
