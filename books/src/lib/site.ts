// Client-safe merchant settings and policy helpers.
import { SUBJECTS, type Subject } from "./catalog";

export type MerchantSettings = {
  legalName: string;
  tradingName: string;
  registrationNumber: string;
  taxNumber: string;
  registeredAddress: string;
  supportEmail: string;
  privacyEmail: string;
  governingLaw: string;
  about: string;
  eligibleCountries: string[];
  /** Business telephone, empty until the owner supplies one. */
  businessPhone: string;
  /** ISO 3166-1 alpha-2 country of the company, empty until supplied. */
  businessCountry: string;
};

export const EMPTY_SETTINGS: MerchantSettings = {
  legalName: "",
  tradingName: "",
  registrationNumber: "",
  taxNumber: "",
  registeredAddress: "",
  supportEmail: "",
  privacyEmail: "",
  governingLaw: "",
  about: "",
  eligibleCountries: [],
  businessPhone: "",
  businessCountry: "",
};

export type PolicySummary = { slug: string; title: string; summary: string; version: number; updatedAt: string };
export type Policy = PolicySummary & { body: string };
export type Site = { settings: MerchantSettings; policies: PolicySummary[]; subjects: Subject[] };
export const EMPTY_SITE: Site = { settings: EMPTY_SETTINGS, policies: [], subjects: [...SUBJECTS] };

/** Brazil is never eligible, whatever the configured list says. */
export const BLOCKED_COUNTRIES = ["BR"] as const;

export const NOT_PUBLISHED = "[not yet published]";

export function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function eligibleCountries(settings: MerchantSettings): string[] {
  return settings.eligibleCountries.filter(
    (c) => /^[A-Z]{2}$/.test(c) && !(BLOCKED_COUNTRIES as readonly string[]).includes(c),
  );
}

/** Where a policy lives on the site. */
export function policyPath(slug: string): string {
  if (slug === "contact" || slug === "about" || slug === "faq") return `/${slug}`;
  return `/policies/${slug}`;
}

export const PHONE_PATTERN = /^\+?[0-9][0-9 ().-]{5,28}$/;

/** Telephone and country are left out entirely while unknown, instead of showing a marker. */
const OPTIONAL_TOKENS: Record<string, (s: MerchantSettings) => string> = {
  business_phone: (s) => s.businessPhone,
  business_country: (s) => s.businessCountry,
};

/** Replaces {{tokens}} in policy text with merchant details, or a visible "not yet published". */
export function fillTokens(input: string, s: MerchantSettings): string {
  let body = input;
  for (const [token, read] of Object.entries(OPTIONAL_TOKENS)) {
    if (read(s).trim() !== "") continue;
    body = body
      .replace(new RegExp(`,\\s*\\{\\{${token}\\}\\}`, "g"), "")
      .replace(new RegExp(`^- [^{}\\n]*\\{\\{${token}\\}\\}[ \\t]*\\n?`, "gm"), "");
  }
  const countries = eligibleCountries(s);
  const values: Record<string, string> = {
    legal_name: s.legalName,
    trading_name: s.tradingName,
    registration_number: s.registrationNumber,
    tax_number: s.taxNumber,
    registered_address: s.registeredAddress.replace(/\s*\n+\s*/g, ", "),
    support_email: s.supportEmail,
    privacy_email: s.privacyEmail || s.supportEmail,
    governing_law: s.governingLaw,
    about: s.about,
    business_phone: s.businessPhone,
    business_country: s.businessCountry ? countryName(s.businessCountry) : "",
    eligible_countries:
      countries.length > 0
        ? countries.map(countryName).join(", ")
        : "none yet, so sales are not open",
  };
  return body.replace(/\{\{([a-z_]+)\}\}/g, (_, key: string) => {
    const v = values[key];
    return v && v.trim() !== "" ? v.trim() : NOT_PUBLISHED;
  });
}

export const SUPPORT_KINDS = [
  { key: "general", label: "General question" },
  { key: "access", label: "Access to my books" },
  { key: "duplicate_charge", label: "Charged twice" },
  { key: "defective_content", label: "Faulty or missing content" },
  { key: "cancellation", label: "Cancellation or refund" },
  { key: "privacy", label: "Privacy" },
  { key: "complaint", label: "Complaint" },
] as const;

export function supportKindLabel(kind: string): string {
  if (kind === "withdrawal") return "Withdrawal from contract";
  return SUPPORT_KINDS.find((k) => k.key === kind)?.label ?? kind;
}

export function withdrawalStatement(input: { name: string; orderNumber: string; summary: string }): string {
  return [
    "I hereby give notice that I withdraw from my contract for the supply of the following digital content.",
    `Order: ${input.orderNumber}`,
    `Name: ${input.name}`,
    input.summary.trim() ? `Details: ${input.summary.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Organization structured data: the brand, and only the company details that are filled in. */
export function organizationJsonLd(s: MerchantSettings): Record<string, unknown> {
  const org: Record<string, unknown> = { "@context": "https://schema.org", "@type": "Organization", name: "Bright Haven" };
  if (s.legalName.trim()) org["legalName"] = s.legalName.trim();
  if (s.supportEmail.trim()) org["email"] = s.supportEmail.trim();
  if (s.businessPhone.trim()) org["telephone"] = s.businessPhone.trim();
  const street = s.registeredAddress.replace(/\s*\n+\s*/g, ", ").trim();
  if (street || s.businessCountry) {
    org["address"] = {
      "@type": "PostalAddress",
      ...(street ? { streetAddress: street } : {}),
      ...(s.businessCountry ? { addressCountry: s.businessCountry } : {}),
    };
  }
  return org;
}
