import { cleanFbcValue } from "@/lib/attribution-core";
import { currentClickFbc } from "@/lib/attribution";
// Meta (Facebook) Pixel + Conversions API helper.
// Every browser event is mirrored server-side with the SAME event_id so Meta
// deduplicates the pair instead of double-counting.

export const META_PIXEL_ID = "3390495704454901";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export type MetaEventName =
  | "PageView"
  | "ViewContent"
  | "Search"
  | "InitiateCheckout"
  | "AddPaymentInfo"
  | "Lead"
  | "Contact"
  | "CompleteRegistration";

export type MetaUserData = {
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
};

export type MetaEventOptions = {
  customData?: Record<string, unknown>;
  userData?: MetaUserData;
  /** Set to false for custom (non-standard) events. */
  standard?: boolean;
  /** Optional caller-provided event id; ignored unless it matches SAFE_EVENT_ID. */
  eventId?: string;
};

const ALLOWED_EVENT_NAMES: ReadonlySet<string> = new Set<MetaEventName>([
  "PageView", "ViewContent", "Search", "InitiateCheckout", "AddPaymentInfo", "Lead", "Contact", "CompleteRegistration",
]);

const SAFE_EVENT_ID = /^[A-Za-z0-9_-]{1,120}$/;

function newEventId() {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
  } catch {
    /* ignore */
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  // Malformed cookie values (URIError) or blocked cookie access (SecurityError)
  // must never break tracking, the page or checkout.
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1")}=([^;]*)`),
    );
    return match ? decodeURIComponent(match[1]) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Meta sets _fbc from the fbclid query param, but only after the pixel has
 * booted. Persist it ourselves so the very first event already carries it.
 */
function ensureFbc(): string | undefined {
  if (typeof window === "undefined") return undefined;
  // A click in the current URL decides (shared with checkout attribution, so
  // events and the checkout context carry the same fbc/timestamp).
  const cur = currentClickFbc();
  if (cur.handled) return cur.fbc;
  return cleanFbcValue(readCookie("_fbc"));
}

/**
 * The pixel writes _fbp asynchronously; seed it ourselves so the first
 * server-side event already has a stable browser id (Meta requires at least
 * one user-data parameter).
 */
function ensureFbp(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const existing = readCookie("_fbp");
  if (existing) return existing;
  const value = `fb.1.${Date.now()}.${Math.floor(Math.random() * 1e10)}`;
  try {
    document.cookie = `_fbp=${value}; path=/; max-age=${60 * 60 * 24 * 90}; SameSite=Lax`;
  } catch {
    return undefined;
  }
  return value;
}

async function sendToConversionsApi(payload: Record<string, unknown>) {
  try {
    const body = JSON.stringify(payload);
    // keepalive so the event still leaves the page during a redirect to checkout.
    await fetch("/api/public/meta-capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    /* tracking must never break the UI */
  }
}

/** Fire a Meta event on both the Pixel and the Conversions API (deduplicated). */
export function trackMeta(
  eventName: MetaEventName,
  options: MetaEventOptions = {},
) {
  if (typeof window === "undefined") return;
  // Runtime guard: malformed callers (undefined/empty/unknown names) send nothing.
  if (typeof eventName !== "string" || !ALLOWED_EVENT_NAMES.has(eventName)) return;
  const eventId =
    typeof options.eventId === "string" && SAFE_EVENT_ID.test(options.eventId)
      ? options.eventId
      : newEventId();
  const customData = options.customData ?? {};
  const standard = options.standard ?? true;

  try {
    if (typeof window.fbq === "function") {
      window.fbq(standard ? "track" : "trackCustom", eventName, customData, {
        eventID: eventId,
      });
    }
  } catch {
    /* ignore */
  }

  // Building the payload reads cookies/location; tracking must never throw.
  try {
    void sendToConversionsApi({
      eventName,
      eventId,
      eventSourceUrl: window.location.href,
      fbp: ensureFbp(),
      fbc: ensureFbc(),
      customData,
      userData: options.userData,
    });
  } catch {
    /* ignore */
  }
}

export function trackMetaPageView() {
  trackMeta("PageView");
}
