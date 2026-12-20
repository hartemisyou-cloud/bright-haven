// Pure checkout validation. Everything here is recomputed on the server from the database;
// nothing the browser sends except the list of SKUs, the country and the two ticks is trusted.
import { BLOCKED_COUNTRIES } from "./site";

export const MAX_BAG_ITEMS = 35;

export type CheckoutProduct = {
  sku: string;
  kind: "book" | "kit";
  title: string;
  priceCents: number;
  published: boolean;
  salesEnabled: boolean;
};

export type AssetInfo = { sku: string; format: string; sha256: string; bytes: number };
export type LineFile = AssetInfo & { title: string };

export type CheckoutLine = {
  sku: string;
  kind: "book" | "kit";
  title: string;
  priceCents: number;
  licensedSkus: string[];
  files: LineFile[];
};

export type CheckoutErrorCode =
  | "empty"
  | "too_many"
  | "invalid_sku"
  | "duplicate"
  | "unknown"
  | "not_on_sale"
  | "kit_incomplete"
  | "overlap"
  | "already_owned"
  | "files_missing"
  | "country_required"
  | "country_blocked"
  | "country_not_eligible"
  | "consent_required";

export type CheckoutError = { code: CheckoutErrorCode; message: string; skus?: string[] };

export type CheckoutInput = {
  skus: string[];
  products: CheckoutProduct[];
  kitMembers: Record<string, string[]>;
  assets: AssetInfo[];
  ownedSkus: string[];
};

const REQUIRED_FORMATS = ["pdf", "epub"] as const;

export function buildCheckout(input: CheckoutInput): { lines: CheckoutLine[]; totalCents: number; errors: CheckoutError[] } {
  const errors: CheckoutError[] = [];
  const bySku = new Map(input.products.map((p) => [p.sku, p]));
  const titleOf = (sku: string) => bySku.get(sku)?.title ?? sku;

  if (input.skus.length === 0) return { lines: [], totalCents: 0, errors: [{ code: "empty", message: "Your bag is empty." }] };
  if (input.skus.length > MAX_BAG_ITEMS) {
    return { lines: [], totalCents: 0, errors: [{ code: "too_many", message: "There are too many items in this bag." }] };
  }
  const malformed = input.skus.filter((s) => !/^RF-(K\d{2}|\d{3})$/.test(s));
  if (malformed.length > 0) return { lines: [], totalCents: 0, errors: [{ code: "invalid_sku", message: "This bag contains an item we do not recognise." }] };
  const dupes = input.skus.filter((s, i) => input.skus.indexOf(s) !== i);
  if (dupes.length > 0) {
    errors.push({ code: "duplicate", message: "Each title can be bought only once per order.", skus: [...new Set(dupes)] });
  }

  const lines: CheckoutLine[] = [];
  for (const sku of new Set(input.skus)) {
    const p = bySku.get(sku);
    if (!p || !p.published) {
      errors.push({ code: "unknown", message: "An item in your bag is no longer in the catalogue.", skus: [sku] });
      continue;
    }
    if (!p.salesEnabled) {
      errors.push({ code: "not_on_sale", message: `Sales are not yet open for ${p.title}.`, skus: [sku] });
      continue;
    }
    const licensed = p.kind === "kit" ? (input.kitMembers[sku] ?? []) : [sku];
    const members = licensed.map((m) => bySku.get(m));
    if (licensed.length === 0 || members.some((m) => !m || m.kind !== "book" || !m.published)) {
      errors.push({ code: "kit_incomplete", message: `${p.title} cannot be sold because one of its books is unavailable.`, skus: [sku] });
      continue;
    }
    const files: LineFile[] = [];
    const missing: string[] = [];
    for (const m of licensed) {
      for (const format of REQUIRED_FORMATS) {
        const asset = input.assets.find((a) => a.sku === m && a.format === format && a.bytes > 0);
        if (asset) files.push({ ...asset, title: titleOf(m) });
        else missing.push(`${titleOf(m)} (${format.toUpperCase()})`);
      }
    }
    if (missing.length > 0) {
      errors.push({ code: "files_missing", message: `${p.title} cannot be sold yet: its files are not all in place.`, skus: [sku] });
      continue;
    }
    lines.push({ sku, kind: p.kind, title: p.title, priceCents: p.priceCents, licensedSkus: licensed, files });
  }

  // One licence per title: no book may be granted twice by the same order…
  const granted = new Map<string, string[]>();
  for (const line of lines) for (const s of line.licensedSkus) granted.set(s, [...(granted.get(s) ?? []), line.sku]);
  for (const [book, sources] of granted) {
    if (sources.length > 1) {
      errors.push({
        code: "overlap",
        message: `${titleOf(book)} is in your bag more than once (${sources.map(titleOf).join(" and ")}). Remove one of them.`,
        skus: sources,
      });
    }
  }
  // …or be one the customer already owns.
  for (const line of lines) {
    const owned = line.licensedSkus.filter((s) => input.ownedSkus.includes(s));
    if (owned.length > 0) {
      errors.push({
        code: "already_owned",
        message:
          line.kind === "kit"
            ? `${line.title} contains ${owned.map(titleOf).join(", ")}, already in your library.`
            : `${line.title} is already in your library.`,
        skus: [line.sku],
      });
    }
  }
  return { lines, totalCents: lines.reduce((sum, l) => sum + l.priceCents, 0), errors };
}

export function checkBuyer(input: {
  country: string;
  eligibleCountries: string[];
  consentImmediate: boolean;
  consentAcknowledgement: boolean;
}): CheckoutError[] {
  const errors: CheckoutError[] = [];
  const country = input.country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) errors.push({ code: "country_required", message: "Choose your country." });
  else if ((BLOCKED_COUNTRIES as readonly string[]).includes(country)) {
    errors.push({ code: "country_blocked", message: "We do not sell to customers in Brazil." });
  } else if (!input.eligibleCountries.includes(country)) {
    errors.push({ code: "country_not_eligible", message: "We do not sell to that country." });
  }
  if (!input.consentImmediate || !input.consentAcknowledgement) {
    errors.push({ code: "consent_required", message: "Both confirmations are needed before you can pay." });
  }
  return errors;
}
