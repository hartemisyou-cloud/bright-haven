// Ensures returning visitors never stay stuck on an old cached build.
// - Unregisters any legacy Service Worker
// - Clears CacheStorage entries left behind by it
// - Drops stale localStorage translation caches from previous builds

import { migrateKey } from "@/lib/storage-migrate";

const BUILD_KEY = "hu-build-id";
const LEGACY_BUILD_KEY = "fh-build-id"; // previous site name; moved once
// Bump this whenever a release must invalidate client caches.
export const BUILD_ID = "2026-12-05-neutral-checkout-copy";

export async function purgeStaleClientCaches() {
  if (typeof window === "undefined") return;

  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    /* ignore */
  }

  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    /* ignore */
  }

  try {
    migrateKey(localStorage, LEGACY_BUILD_KEY, BUILD_KEY);
    const previous = localStorage.getItem(BUILD_KEY);
    if (previous !== BUILD_ID) {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("hu-i18n") || key.startsWith("fh-i18n")) localStorage.removeItem(key);
      }
      localStorage.setItem(BUILD_KEY, BUILD_ID);
    }
  } catch {
    /* ignore */
  }
}
