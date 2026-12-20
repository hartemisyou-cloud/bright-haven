// Pure email builders (no I/O) so their content can be tested.
import { formatPrice } from "./catalog";
import { countryName, supportKindLabel, type MerchantSettings } from "./site";

export type EmailContent = { subject: string; text: string; html: string };

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function toHtml(text: string): string {
  const body = esc(text)
    .replace(/(https:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')
    .replace(/\n/g, "<br>");
  return `<div style="font-family:Georgia,serif;font-size:16px;line-height:1.55;color:#1f2a4d;max-width:600px">${body}</div>`;
}

export function utcStamp(iso: string): string {
  return `${new Date(iso).toISOString().replace("T", " ").slice(0, 19)} UTC`;
}

function signature(s: MerchantSettings): string[] {
  const lines = ["Bright Haven"];
  if (s.legalName) lines.push(s.legalName);
  if (s.registeredAddress) lines.push(s.registeredAddress.replace(/\s*\n+\s*/g, ", "));
  if (s.businessCountry) lines.push(countryName(s.businessCountry));
  if (s.supportEmail) lines.push(s.supportEmail);
  if (s.businessPhone) lines.push(s.businessPhone);
  return lines;
}

export type OrderEmailInput = {
  orderNumber: string;
  paidAt: string;
  totalCents: number;
  country: string;
  items: { title: string; priceCents: number; files: { title: string; format: string }[] }[];
  consent: { version: string; immediate: string; acknowledgement: string; acceptedAt: string } | null;
  policyVersions: Record<string, number>;
  siteUrl: string;
  settings: MerchantSettings;
  contractPolicies?: { title: string; version: number; body: string }[];
};

export function orderConfirmationEmail(i: OrderEmailInput): EmailContent {
  const lines: string[] = [
    `Thank you. Your payment for order ${i.orderNumber} was confirmed on ${utcStamp(i.paidAt)}.`,
    "",
    "WHAT YOU BOUGHT",
    ...i.items.flatMap((item) => [
      `- ${item.title}: ${formatPrice(item.priceCents)}`,
      ...item.files.map((f) => `    ${f.title} (${f.format.toUpperCase()})`),
    ]),
    "",
    `Total charged: ${formatPrice(i.totalCents)} (US dollars). This is the final price, including taxes where they apply. No shipping or fees were added.`,
    `Country given at checkout: ${i.country}`,
    "",
    "YOUR BOOKS",
    "Your books are in My Library. Sign in to download the PDF and EPUB files:",
    `${i.siteUrl}/library`,
    `Order details: ${i.siteUrl}/orders/${i.orderNumber}`,
    "",
  ];
  if (i.consent) {
    lines.push(
      "WHAT YOU CONFIRMED AT CHECKOUT",
      `On ${utcStamp(i.consent.acceptedAt)} you confirmed (wording version ${i.consent.version}):`,
      `1. "${i.consent.immediate}"`,
      `2. "${i.consent.acknowledgement}"`,
      "",
    );
  }
  lines.push(
    "YOUR RIGHTS",
    "If you are a consumer in the EU or the UK, you normally have 14 days to withdraw. Each title is considered separately: downloading one title does not affect your right to withdraw from titles you have not downloaded. For a title you have started to download, the right may have ended only where the law permits and all required conditions are met. Having the books in your library does not end that right, and we never refuse a withdrawal request automatically.",
    `Withdraw: ${i.siteUrl}/withdraw`,
    "Your rights for faulty or missing content are not affected by downloading.",
    "",
    "CONDITIONS THAT APPLY TO THIS ORDER",
    `Terms of Sale (version ${i.policyVersions["terms-of-sale"] ?? "current"}): ${i.siteUrl}/policies/terms-of-sale`,
    `Refund & Cancellation Policy (version ${i.policyVersions["refunds"] ?? "current"}): ${i.siteUrl}/policies/refunds`,
    `Digital Delivery Policy (version ${i.policyVersions["digital-delivery"] ?? "current"}): ${i.siteUrl}/policies/digital-delivery`,
    `Copyright & Licensing Policy (version ${i.policyVersions["copyright-licensing"] ?? "current"}): ${i.siteUrl}/policies/copyright-licensing`,
    "",
    "Please keep this email as your record of the purchase.",
    "",
    ...signature(i.settings),
  );
  if (i.contractPolicies && i.contractPolicies.length > 0) {
    lines.push("", "FULL CONDITIONS IN FORCE FOR THIS PURCHASE");
    for (const p of i.contractPolicies) lines.push("", `${p.title} — version ${p.version}`, "", p.body);
  }
  const text = lines.join("\n");
  return { subject: `Your Bright Haven order ${i.orderNumber}`, text, html: toHtml(text) };
}

export type SupportEmailInput = {
  protocol: string;
  kind: string;
  name: string;
  email: string;
  orderNumber: string | null;
  message: string;
  statement: string | null;
  createdAt: string;
  settings: MerchantSettings;
  siteUrl: string | null;
};

export function supportAcknowledgementEmail(i: SupportEmailInput): EmailContent {
  const withdrawal = i.kind === "withdrawal";
  const lines = withdrawal
    ? [
        `We received your withdrawal from contract on ${utcStamp(i.createdAt)}.`,
        `Reference: ${i.protocol}`,
        "",
        "YOUR STATEMENT",
        i.statement ?? i.message,
        "",
        "This email confirms that we received your statement on the date above. No request is refused automatically: a person assesses it title by title and replies in writing with the outcome and the reason. A download of one title does not affect the titles you have not downloaded. Where the withdrawal applies, the refund is made within 14 days of your notice, to the payment method you used. Your other statutory rights are not affected.",
      ]
    : [
        `We received your message on ${utcStamp(i.createdAt)}.`,
        `Reference: ${i.protocol}`,
        `Subject: ${supportKindLabel(i.kind)}`,
        ...(i.orderNumber ? [`Order: ${i.orderNumber}`] : []),
        "",
        "YOUR MESSAGE",
        i.message,
        "",
        "We will answer by email. Please quote the reference if you write again.",
      ];
  lines.push("", ...signature(i.settings));
  const text = lines.join("\n");
  return {
    subject: withdrawal
      ? `Withdrawal received: ${i.protocol}`
      : `We received your message: ${i.protocol}`,
    text,
    html: toHtml(text),
  };
}

export function ownerNotificationEmail(i: SupportEmailInput): EmailContent {
  const text = [
    `New ${supportKindLabel(i.kind).toLowerCase()} request ${i.protocol}, received ${utcStamp(i.createdAt)}.`,
    `From: ${i.name} <${i.email}>`,
    ...(i.orderNumber ? [`Order: ${i.orderNumber}`] : []),
    "",
    i.statement ?? i.message,
    ...(i.siteUrl ? ["", `Open in the admin panel: ${i.siteUrl}/admin/support`] : []),
  ].join("\n");
  return { subject: `[Bright Haven] ${supportKindLabel(i.kind)}: ${i.protocol}`, text, html: toHtml(text) };
}
