import { defaultParseSearch, defaultStringifySearch } from "@tanstack/react-router";
import { ATTRIBUTION_KEYS } from "./attribution-core";

// The default router JSON parser rounds numeric ad IDs and coerces macros.
// Preserve only the attribution allowlist as raw decoded strings; all other
// application search state keeps the framework's JSON semantics.
export function parseAttributionSearch(search: string): Record<string, unknown> {
  const result: Record<string, unknown> = { ...defaultParseSearch(search) };
  const raw = new URLSearchParams(search);
  for (const key of ATTRIBUTION_KEYS) {
    if (raw.has(key)) result[key] = raw.get(key);
  }
  return result;
}

export function stringifyAttributionSearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams(defaultStringifySearch(search));
  for (const key of ATTRIBUTION_KEYS) {
    if (typeof search[key] === "string") params.set(key, search[key]);
  }
  const out = params.toString();
  return out ? `?${out}` : "";
}

export function withoutDonate(location: { pathname: string; search: string; hash: string }): string {
  const params = new URLSearchParams(location.search);
  params.delete("donate");
  const search = params.toString();
  return `${location.pathname}${search ? `?${search}` : ""}${location.hash}`;
}