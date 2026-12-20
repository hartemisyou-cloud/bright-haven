/** Format sourced timestamps without changing the underlying donation record. */
export function formatDonorTime(value: string, now: number | null, lang = "en"): string {
  if (value === "Date unavailable") return "";
  // Legacy relative labels stay untouched; only explicit ISO dates are parsed.
  if (!/^\d{4}-\d{2}-\d{2}T/.test(value)) return value;
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return value;
  if (now === null || timestamp > now) return value.slice(0, 10);
  const seconds = Math.floor((now - timestamp) / 1000);
  if (lang === "es") {
    if (seconds < 60) return "ahora mismo";
    if (seconds < 3600) return `hace ${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `hace ${Math.floor(seconds / 3600)} h`;
    if (seconds < 604800) return `hace ${Math.floor(seconds / 86400)} d`;
    if (seconds < 2592000) return `hace ${Math.floor(seconds / 604800)} sem`;
    if (seconds < 31536000) return `hace ${Math.floor(seconds / 2592000)} mes`;
    return `hace ${Math.floor(seconds / 31536000)} a`;
  }
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
  if (seconds < 31536000) return `${Math.floor(seconds / 2592000)}mo ago`;
  return `${Math.floor(seconds / 31536000)}y ago`;
}