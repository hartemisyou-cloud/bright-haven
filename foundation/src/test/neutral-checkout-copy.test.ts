import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { footerPaymentCopy } from "@/i18n/footer-copy";
import { campaignCopy } from "@/i18n/campaign-copy";
import { refundPolicy } from "@/config/refund-policy";
import { brand } from "@/config/brand";
import { BUILD_ID } from "@/lib/cache-buster";

// Files whose strings reach visitors. Code comments are stripped so an internal
// note about the old provider cannot fail a copy check.
const PUBLIC_COPY_FILES = [
  "src/i18n/campaign-copy.ts",
  "src/i18n/footer-copy.ts",
  "src/config/brand.ts",
  "src/config/refund-policy.ts",
  "src/components/site/TrustStrip.tsx",
  "src/components/site/Footer.tsx",
  "src/components/site/DonationSheet.tsx",
  "src/routes/about.tsx",
  "src/routes/index.tsx",
  "src/routes/terms.tsx",
  "src/routes/privacy.tsx",
  "src/routes/refund-policy.tsx",
  "src/routes/help-center.tsx",
];

const FOOTER_LANGS = [
  "en", "pt", "es", "fr", "de", "it", "nl", "pl", "tr", "ar",
  "hi", "id", "ja", "ko", "zh", "ru", "uk", "sv",
];

function visibleText(file: string): string {
  return readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\*)/.test(line))
    .join("\n");
}

test("no public copy names a payment provider", () => {
  for (const file of PUBLIC_COPY_FILES) {
    expect(visibleText(file).toLowerCase(), file).not.toContain("stripe");
  }
});

test("the donate drawer and trust badges use the neutral secure-checkout wording", () => {
  expect(campaignCopy("en").secureLine).toBe("Secure checkout · SSL encrypted");
  expect(campaignCopy("es").secureLine).toBe("Secure checkout · SSL encrypted");
  expect(campaignCopy("en").trustProtected).toBe("Secure checkout");
  expect(campaignCopy("es").trustProtected).toBe("Pago seguro");
  expect(campaignCopy("en").redirecting).toBe("Redirecting to secure checkout…");
  expect(campaignCopy("en").guaranteeBody).toBe(refundPolicy.notice);
});

test("the refund notice and brand mission name no provider", () => {
  expect(refundPolicy.notice.toLowerCase()).not.toContain("stripe");
  expect(brand.mission.toLowerCase()).not.toContain("stripe");
  expect(refundPolicy.notice).toContain("secure checkout");
});

test("every footer language carries the neutral wording, translated and provider-free", () => {
  const english = footerPaymentCopy("en");
  expect(english).toBe("Read campaign stories and contact us with questions. Secure checkout · SSL encrypted.");
  for (const lang of FOOTER_LANGS) {
    const copy = footerPaymentCopy(lang);
    expect(copy.toLowerCase(), lang).not.toContain("stripe");
    expect(copy.length, lang).toBeGreaterThan(0);
    if (lang !== "en") expect(copy, lang).not.toBe(english);
  }
});

test("translation caches are versioned so provider wording cannot be restored from storage", () => {
  expect(BUILD_ID).toBe("2026-12-05-neutral-checkout-copy");
  expect(readFileSync("src/i18n/engine.ts", "utf8")).toContain("hu-i18n8-");
});
