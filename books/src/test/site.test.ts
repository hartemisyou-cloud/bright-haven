import { describe, expect, it } from "vitest";

import { CONSENT_ACKNOWLEDGEMENT, CONSENT_IMMEDIATE, CONSENT_VERSION } from "@/lib/consent";
import { orderConfirmationEmail, supportAcknowledgementEmail } from "@/lib/email-templates";
import { EMPTY_SETTINGS, eligibleCountries, fillTokens, NOT_PUBLISHED, organizationJsonLd, PHONE_PATTERN, policyPath, withdrawalStatement } from "@/lib/site";

describe("merchant details in policies", () => {
  it("shows a visible marker while details are empty, never an invented value", () => {
    const out = fillTokens("Operated by {{legal_name}} at {{registered_address}}. Law: {{governing_law}}.", EMPTY_SETTINGS);
    expect(out).toBe(`Operated by ${NOT_PUBLISHED} at ${NOT_PUBLISHED}. Law: ${NOT_PUBLISHED}.`);
  });

  it("uses the saved details once they are filled in", () => {
    const s = { ...EMPTY_SETTINGS, legalName: "Example Ltd", registeredAddress: "1 Road\nTown", supportEmail: "help@example.invalid" };
    expect(fillTokens("{{legal_name}}, {{registered_address}}, {{support_email}}, {{privacy_email}}", s)).toBe(
      "Example Ltd, 1 Road, Town, help@example.invalid, help@example.invalid",
    );
  });

  it("lists eligible countries by name and never includes Brazil", () => {
    expect(fillTokens("{{eligible_countries}}", EMPTY_SETTINGS)).toContain("none yet");
    const s = { ...EMPTY_SETTINGS, eligibleCountries: ["GB", "BR", "US"] };
    expect(eligibleCountries(s)).toEqual(["GB", "US"]);
    expect(fillTokens("{{eligible_countries}}", s)).toBe("United Kingdom, United States");
  });

  it("leaves the telephone and country out while unknown and shows them once saved", () => {
    const text = "- Email: {{support_email}}\n- Telephone: {{business_phone}}\n- Post: {{legal_name}}, {{business_country}}\nEnd";
    const empty = fillTokens(text, EMPTY_SETTINGS);
    expect(empty).toBe(`- Email: ${NOT_PUBLISHED}\n- Post: ${NOT_PUBLISHED}\nEnd`);
    expect(empty).not.toContain("{{");
    const s = { ...EMPTY_SETTINGS, legalName: "Example Ltd", supportEmail: "help@example.invalid", businessPhone: "+44 20 0000 0000", businessCountry: "GB" };
    expect(fillTokens(text, s)).toBe("- Email: help@example.invalid\n- Telephone: +44 20 0000 0000\n- Post: Example Ltd, United Kingdom\nEnd");
  });

  it("describes the organisation with the brand and only the details that exist", () => {
    expect(organizationJsonLd(EMPTY_SETTINGS)).toEqual({ "@context": "https://schema.org", "@type": "Organization", name: "Bright Haven" });
    const s = { ...EMPTY_SETTINGS, legalName: "Example Ltd", businessPhone: "+44 20 0000 0000", businessCountry: "GB" };
    expect(organizationJsonLd(s)).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Bright Haven",
      legalName: "Example Ltd",
      telephone: "+44 20 0000 0000",
      address: { "@type": "PostalAddress", addressCountry: "GB" },
    });
  });

  it("accepts real telephone formats and refuses anything else", () => {
    expect(PHONE_PATTERN.test("+44 20 0000 0000")).toBe(true);
    expect(PHONE_PATTERN.test("(020) 0000-0000")).toBe(false);
    expect(PHONE_PATTERN.test("020 0000 0000")).toBe(true);
    expect(PHONE_PATTERN.test("call us")).toBe(false);
    expect(PHONE_PATTERN.test("123")).toBe(false);
  });

  it("limits the withdrawal acknowledgement to the title downloaded", () => {
    expect(CONSENT_ACKNOWLEDGEMENT).toContain("for that title only");
    expect(CONSENT_ACKNOWLEDGEMENT).toContain("Titles I have not downloaded are not affected");
    expect(CONSENT_VERSION).toBe("2026-12-16.4");
  });

  it("gives Contact, About and FAQ their own addresses", () => {
    expect(policyPath("contact")).toBe("/contact");
    expect(policyPath("refunds")).toBe("/policies/refunds");
  });
});

describe("emails", () => {
  const email = orderConfirmationEmail({
    orderNumber: "RFO-ABCDEFGHIJ",
    paidAt: "2026-12-16T10:00:00.000Z",
    totalCents: 27000,
    country: "US",
    items: [{ title: "The Case Desk", priceCents: 25000, files: [{ title: "Postmarked at Dusk", format: "pdf" }] }],
    consent: { version: CONSENT_VERSION, immediate: CONSENT_IMMEDIATE, acknowledgement: CONSENT_ACKNOWLEDGEMENT, acceptedAt: "2026-12-16T09:59:00.000Z" },
    policyVersions: { "terms-of-sale": 3 },
    siteUrl: "https://shop.example",
    settings: EMPTY_SETTINGS,
  });

  it("confirms the purchase with the order, files, total, consents, conditions and library link", () => {
    expect(email.subject).toContain("RFO-ABCDEFGHIJ");
    expect(email.text).toContain("2026-12-16 10:00:00 UTC");
    expect(email.text).toContain("The Case Desk: $250.00");
    expect(email.text).toContain("Postmarked at Dusk (PDF)");
    expect(email.text).toContain("Total charged: $270.00");
    expect(email.text).toContain(CONSENT_IMMEDIATE);
    expect(email.text).toContain(CONSENT_ACKNOWLEDGEMENT);
    expect(email.text).toContain("https://shop.example/library");
    expect(email.text).toContain("Terms of Sale (version 3)");
    expect(email.text).toContain("https://shop.example/withdraw");
  });

  it("does not attach or link the files themselves, and escapes HTML", () => {
    expect(email.text).not.toContain("/api/downloads");
    const ack = supportAcknowledgementEmail({
      protocol: "RFS-0000000000",
      kind: "general",
      name: "A",
      email: "a@example.invalid",
      orderNumber: null,
      message: "<script>alert(1)</script>",
      statement: null,
      createdAt: "2026-12-16T10:00:00.000Z",
      settings: EMPTY_SETTINGS,
      siteUrl: null,
    });
    expect(ack.html).not.toContain("<script>");
    expect(ack.text).toContain("RFS-0000000000");
  });

  it("confirms a withdrawal with its date, reference and statement", () => {
    const statement = withdrawalStatement({ name: "A Reader", orderNumber: "RFO-ABCDEFGHIJ", summary: "" });
    const ack = supportAcknowledgementEmail({
      protocol: "RFS-1111111111",
      kind: "withdrawal",
      name: "A Reader",
      email: "a@example.invalid",
      orderNumber: "RFO-ABCDEFGHIJ",
      message: "",
      statement,
      createdAt: "2026-12-16T10:00:00.000Z",
      settings: EMPTY_SETTINGS,
      siteUrl: null,
    });
    expect(ack.subject).toBe("Withdrawal received: RFS-1111111111");
    expect(ack.text).toContain("2026-12-16 10:00:00 UTC");
    expect(ack.text).toContain("I hereby give notice that I withdraw from my contract");
    expect(ack.text).toContain("Order: RFO-ABCDEFGHIJ");
  });
});

import { allowedPrices, slugify, validateBookFile } from "@/lib/file-rules";

describe("book files and prices in the admin", () => {
  const pad = (head: number[], tail = "") => {
    const bytes = new Uint8Array(2048);
    bytes.set(head);
    bytes.set(Array.from(tail, (c) => c.charCodeAt(0)), 2048 - tail.length);
    return bytes;
  };
  const chars = (s: string) => Array.from(s, (c) => c.charCodeAt(0));

  it("accepts a complete PDF and refuses anything else as PDF", () => {
    expect(validateBookFile(pad(chars("%PDF-1.7"), "%%EOF\n"), "pdf")).toBeNull();
    expect(validateBookFile(pad(chars("%PDF-1.7")), "pdf")).toContain("incomplete");
    expect(validateBookFile(pad(chars("<html>"), "%%EOF"), "pdf")).toBe("This is not a PDF file.");
    expect(validateBookFile(new Uint8Array(10), "pdf")).toContain("too small");
  });

  it("accepts an EPUB only when its first ZIP entry is the EPUB mimetype", () => {
    const zip = [0x50, 0x4b, 0x03, 0x04, ...new Array<number>(26).fill(0)];
    expect(validateBookFile(pad([...zip, ...chars("mimetypeapplication/epub+zip")]), "epub")).toBeNull();
    expect(validateBookFile(pad([...zip, ...chars("word/document.xml")]), "epub")).toContain("not a valid EPUB");
    expect(validateBookFile(pad(chars("%PDF-1.7"), "%%EOF"), "epub")).toBe("This is not an EPUB file.");
  });

  it("allows only the seven price levels, split by type", () => {
    expect(allowedPrices("book")).toEqual([2000, 3000, 5000, 10000, 15000]);
    expect(allowedPrices("kit")).toEqual([25000, 50000]);
  });

  it("builds slugs the same way the catalogue does", () => {
    expect(slugify("The Clockmaker's Guests")).toBe("the-clockmakers-guests");
  });
});

import { filterCatalog, SUBJECTS, type CatalogProduct } from "@/lib/catalog";

describe("editable categories", () => {
  it("uses the database category keys when filtering newly categorised books", () => {
    const p: CatalogProduct = {
      sku: "RF-031", kind: "book", title: "Isolated fixture", slug: "isolated-fixture",
      category: "New subject", position: 31, priceCents: 2000, salesEnabled: false,
      subtitle: null, synopsis: null, frontUrl: null, backUrl: null, memberSkus: [],
    };
    const filters = { q: "", subjects: ["new-subject"], type: "all", prices: [], status: "all", sort: "catalogue" };
    expect(filterCatalog([p], filters, [...SUBJECTS, { key: "new-subject", label: "New subject", line: "" }])).toEqual([p]);
    expect(filterCatalog([p], { ...filters, subjects: ["mystery"] }, SUBJECTS)).toEqual([]);
  });
});

describe("durable contract email", () => {
  it("includes the complete saved conditions, not just links that might change later", () => {
    const email = orderConfirmationEmail({
      orderNumber: "RFO-ABCDEFGHIJ", paidAt: "2026-12-16T10:00:00Z", totalCents: 2000,
      country: "US", items: [], consent: null, policyVersions: { "terms-of-sale": 1 },
      siteUrl: "https://shop.example", settings: EMPTY_SETTINGS,
      contractPolicies: [{ title: "Terms of Sale", version: 1, body: "The complete conditions saved for this order." }],
    });
    expect(email.text).toContain("FULL CONDITIONS IN FORCE FOR THIS PURCHASE");
    expect(email.text).toContain("Terms of Sale — version 1");
    expect(email.text).toContain("The complete conditions saved for this order.");
  });
});
