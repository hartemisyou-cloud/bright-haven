import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { brand } from "@/config/brand";
import { refundPolicy } from "@/config/refund-policy";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `Refund & Cancellation Policy — ${brand.name}` },
      { name: "description", content: `We want you to give with confidence. This policy explains how donations, refunds, and recurring gifts work at ${brand.name} — clearly and fairly.` },
      { property: "og:title", content: `Refund & Cancellation Policy — ${brand.name}` },
      { property: "og:description", content: `How donations, refunds, and recurring gifts work at ${brand.name}.` },
      { name: "twitter:title", content: `Refund & Cancellation Policy — ${brand.name}` },
      { name: "twitter:description", content: `How donations, refunds, and recurring gifts work at ${brand.name}.` },
    ],
  }),
  component: () => (
    <LegalPage
      title="Refund & Cancellation Policy"
      updated="November 12, 2026"
      sections={[
        {
          id: "overview",
          title: "Overview",
          body: [
            `At ${brand.name}, every contribution matters, and we want you to give with confidence. Payments are processed through a secure checkout. Your contribution is intended to support the needs described in the selected campaign.`,
            `We know questions occasionally come up, and we review every legitimate concern fairly and in good faith. This policy explains when a refund may be available, how recurring (monthly) donations work, and how to reach us if something doesn't look right.`,
          ],
        },
        {
          id: "finality",
          title: "Donation Finality",
          body: [
            refundPolicy.notice,
            `Contact us to request your refund. Our team verifies the payment and the applicable campaign condition before processing it. Other refund requests are reviewed on a case-by-case basis.`,
          ],
        },
        {
          id: "eligible",
          title: "Eligible Refund Requests",
          body: [
            `You are entitled to a ${refundPolicy.refundPercentage}% refund if the campaign does not reach its goal or is found to be fraudulent. We may also consider refunds for the following payment issues:`,
            `• A duplicate donation — you were charged more than once for the same intended gift.\n• An accidental or incorrect amount entered at checkout.\n• An unauthorized or fraudulent payment made without your permission.\n• A payment processing or technical error.`,
            `If your situation falls into one of these categories, please reach out — we're here to help make it right.`,
          ],
        },
        {
          id: "non-refundable",
          title: "Non-Refundable Situations",
          body: [
            `To keep support flowing to real causes, refunds are generally not granted for:`,
            `• A simple change of mind or donor's remorse.\n• Disagreement with a cause or its organizer.\n• Delays or outcomes that differ from what you hoped for, unless the campaign does not reach its goal or is found to be fraudulent.`,
            `Charitable giving involves real-world uncertainty. A donation is a contribution toward a cause — not the purchase of a guaranteed result, timeline, or outcome.`,
          ],
        },
        {
          id: "recurring",
          title: "Recurring / Monthly Donations",
          body: [
            `We're deeply grateful to our monthly supporters — recurring gifts provide steady, dependable help that lets causes plan ahead.`,
            `• You can cancel a recurring (monthly) donation at any time.\n• Cancellation stops all future charges going forward.\n• Cancellation does not retroactively refund donations that have already been processed.`,
            `Because we don't use accounts or dashboards, our team handles cancellations directly for you. To cancel a recurring donation, simply contact us (see Contact Information) using the email address you used at checkout, and we'll take care of it promptly.`,
          ],
        },
        {
          id: "review-process",
          title: "Refund Review Process",
          body: [
            `Since ${brand.name} does not use accounts or logins, we only need a few details to locate your donation and review your request. Please include:`,
            `• Your full name (as entered at checkout).\n• The email address used for the donation.\n• The approximate date of the donation.\n• The donation amount.\n• A short explanation of the issue.`,
            `Providing this information helps us review your request quickly and accurately. We may request additional details to verify a payment when necessary.`,
          ],
        },
        {
          id: "processing-time",
          title: "Refund Processing Time",
          body: [
            `We aim to review refund requests within 5–7 business days of receiving the information above. Full refunds for campaigns that do not reach their goal or are found fraudulent are processed after verification and returned to the original payment method. Other approved refunds are also returned to the original payment method.`,
            `Depending on your bank or card issuer, it may take an additional 5–10 business days for the refunded amount to appear on your statement.`,
          ],
        },
        {
          id: "fraud",
          title: "Fraud, Abuse & Payment Disputes",
          body: [
            `We're committed to protecting donors, organizers, and the integrity of the Platform. If you have a concern about a donation, please contact us first — in nearly all cases we can resolve it directly, and usually faster than a bank dispute.`,
            `Filing a chargeback or payment dispute without first contacting us may delay resolution, and we reserve the right to respond to disputes with documentation of the transaction. We also reserve the right to decline requests that show signs of abuse — for example, repeated or coordinated refund or chargeback activity, or attempts to reverse legitimate, completed donations. These measures exist to keep ${brand.name} safe and trustworthy for everyone.`,
          ],
        },
        {
          id: "contact",
          title: "Contact Information",
          body: [
            `Questions, cancellations, or refund requests? We're happy to help:`,
            `Email: ${brand.supportEmail}`,
          ],
        },
      ]}
    />
  ),
});
