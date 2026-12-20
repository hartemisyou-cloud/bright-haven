// Opaque campaign codes shared by the checkout server route and the
// donation return pages. Pure module — no browser or server dependencies.
import { campaigns } from "@/data/mockData";

function fnv1a32(s: string, seed = 0x811c9dc5): number {
  let h = seed;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Current format: stable opaque `cmp_<32 hex>` derived from the internal ID. */
export function campaignCode(id: string): string {
  const a = fnv1a32(id).toString(16).padStart(8, "0");
  const b = fnv1a32(id, 0x01000193 ^ 0x9e3779b9).toString(16).padStart(8, "0");
  const c = fnv1a32(id, 0x01000193 ^ 0x85ebca6b).toString(16).padStart(8, "0");
  const d = fnv1a32(id, 0x01000193 ^ 0xc2b2ae35).toString(16).padStart(8, "0");
  return `cmp_${a}${b}${c}${d}`;
}

/** Previous `cmp_` format already emitted in older metadata/return URLs: `cmp_<16 hex>`. */
export function legacyCmpCode(id: string): string {
  const a = fnv1a32(id).toString(16).padStart(8, "0");
  const b = fnv1a32(id, 0x01000193 ^ 0x9e3779b9).toString(16).padStart(8, "0");
  return `cmp_${a}${b}`;
}

/** Legacy format already emitted in older return URLs: `c<10 digits>`. */
export function legacyCampaignCode(id: string): string {
  return `c${fnv1a32(id).toString().padStart(10, "0")}`;
}

/** Resolve `cmp_` code (new 32-hex or legacy 16-hex), legacy `c` code, or legacy raw slug to a campaign. */
export function resolveCampaignByCode(code: string | undefined) {
  if (!code) return undefined;
  return (
    campaigns.find((c) => campaignCode(c.id) === code) ??
    campaigns.find((c) => legacyCmpCode(c.id) === code) ??
    campaigns.find((c) => legacyCampaignCode(c.id) === code) ??
    campaigns.find((c) => c.id === code)
  );
}
