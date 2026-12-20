// One-time move of values saved under the previous site's key names (fh_*/fh-*)
// to Heart United key names. The stored value is copied unchanged, so existing
// csid, tab ids and language choice survive. Never throws.

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function migrateKey(storage: StorageLike | undefined, oldKey: string, newKey: string): void {
  if (!storage) return;
  try {
    const old = storage.getItem(oldKey);
    if (old === null) return;
    if (storage.getItem(newKey) === null) storage.setItem(newKey, old);
    storage.removeItem(oldKey);
  } catch {
    /* storage unavailable: keep going with whatever is there */
  }
}

export function safeLocal(): StorageLike | undefined {
  try {
    return typeof localStorage !== "undefined" ? localStorage : undefined;
  } catch {
    return undefined;
  }
}

export function safeSession(): StorageLike | undefined {
  try {
    return typeof sessionStorage !== "undefined" ? sessionStorage : undefined;
  } catch {
    return undefined;
  }
}
