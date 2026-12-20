/**
 * Local session id (csid) used only for checkout attribution.
 *
 * No network telemetry: the site does not call any external analytics
 * endpoint. Attribution (UTMs, csid) travels only through the checkout
 * checkout flow and webhook.
 */

import { migrateKey, safeLocal, safeSession } from "@/lib/storage-migrate";

const SESSION_KEY = "hu_csid";
const TABS_KEY = "hu_csid_tabs";
const TAB_ID_KEY = "hu_tab_id";

// Previous site key names; values are moved once, unchanged.
let migrated = false;
function migrateLegacyKeys() {
  if (migrated) return;
  migrated = true;
  migrateKey(safeLocal(), "fh_csid", SESSION_KEY);
  migrateKey(safeLocal(), "fh_csid_tabs", TABS_KEY);
  migrateKey(safeSession(), "fh_tab_id", TAB_ID_KEY);
}

const INACTIVITY_TTL_MS = 30 * 60 * 1000; // 30 min of inactivity
const MAX_SESSION_MS = 24 * 60 * 60 * 1000; // 24h absolute
const TAB_STALE_MS = 90 * 1000;

type SessionRecord = {
  id: string;
  createdAt: number;
  lastActivity: number;
};

type TabRecord = Record<string, number>;

let tabId: string | null = null;

function isBrowser() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function newId(prefix: string) {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return `${prefix}_${crypto.randomUUID()}`;
    }
  } catch {
    /* ignore */
  }
  return `${prefix}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

function readJSON<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

function getTabId() {
  if (!isBrowser()) return "ssr";
  if (tabId) return tabId;
  try {
    const existing = sessionStorage.getItem(TAB_ID_KEY);
    if (existing) {
      tabId = existing;
      return tabId;
    }
    tabId = newId("tab");
    sessionStorage.setItem(TAB_ID_KEY, tabId);
  } catch {
    tabId = newId("tab");
  }
  return tabId;
}

function touchTab() {
  if (!isBrowser()) return;
  const tabs = readJSON<TabRecord>(TABS_KEY) ?? {};
  const now = Date.now();
  for (const [id, seen] of Object.entries(tabs)) {
    if (now - seen > TAB_STALE_MS) delete tabs[id];
  }
  tabs[getTabId()] = now;
  writeJSON(TABS_KEY, tabs);
}

function hasOtherLiveTab() {
  const tabs = readJSON<TabRecord>(TABS_KEY) ?? {};
  const now = Date.now();
  const me = getTabId();
  return Object.entries(tabs).some(
    ([id, seen]) => id !== me && now - seen <= TAB_STALE_MS,
  );
}

/** Returns the current csid, creating or rotating it per TTL rules. */
export function getSessionId(): string | null {
  if (!isBrowser()) return null;
  migrateLegacyKeys();

  const now = Date.now();
  const rec = readJSON<SessionRecord>(SESSION_KEY);

  if (rec?.id) {
    const expiredByAge = now - rec.createdAt > MAX_SESSION_MS;
    // Another live tab keeps the session alive despite local inactivity.
    const expiredByIdle =
      now - rec.lastActivity > INACTIVITY_TTL_MS && !hasOtherLiveTab();

    if (!expiredByAge && !expiredByIdle) {
      writeJSON(SESSION_KEY, { ...rec, lastActivity: now });
      touchTab();
      return rec.id;
    }
  }

  const fresh: SessionRecord = {
    id: newId("csid"),
    createdAt: now,
    lastActivity: now,
  };
  writeJSON(SESSION_KEY, fresh);
  touchTab();
  return fresh.id;
}
