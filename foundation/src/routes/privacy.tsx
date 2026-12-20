import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { brand } from "@/config/brand";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `Privacy Policy — ${brand.name}` },
      { name: "description", content: `We take your privacy seriously. This policy explains how ${brand.name} collects, uses, and protects your personal information.` },
      { property: "og:title", content: `Privacy Policy — ${brand.name}` },
      { property: "og:description", content: `How ${brand.name} collects, uses, and protects your personal information.` },
      { name: "twitter:title", content: `Privacy Policy — ${brand.name}` },
      { name: "twitter:description", content: `How ${brand.name} collects, uses, and protects your personal information.` },
    ],
  }),
  component: () => (
    <LegalPage
      title="Privacy Policy"
      updated="March 20, 2025"
      sections={[
        {
          id: "overview",
          title: "Overview",
          body: [
            `${brand.name} ("we," "us," or "our") operates the ${brand.name} platform. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.`,
            `By using ${brand.name}, you agree to the collection and use of information in accordance with this policy. If you do not agree with the terms of this Privacy Policy, please do not use our platform.`,
          ],
        },
        {
          id: "info-we-collect",
          title: "Information We Collect",
          body: [
            `We collect information you provide directly to us, as well as information generated automatically when you use our platform.`,
            `Information you provide:\n• Your name and email address when you make a donation, and additional details (such as phone number and location) when you start a campaign.\n• Payment information (processed securely — we do not store full card numbers).\n• Campaign content including titles, descriptions, and photos you upload.\n• Messages and communications you send to our support team.`,
            `Information collected automatically:\n• Browser type, operating system, and device information.\n• IP address and general location data.\n• Pages visited, time spent on the platform, and click patterns.\n• Cookies and similar tracking technologies (see Section 5).`,
          ],
        },
        {
          id: "how-we-use",
          title: "How We Use Your Information",
          body: [
            `We use the information we collect for the following purposes:`,
            `• To process your donations and manage campaigns.\n• To process donations and payments securely.\n• To communicate with you about your donations, receipts, and campaigns.\n• To send platform updates, policy changes, and promotional communications (you may opt out at any time).\n• To detect, prevent, and investigate fraud or misuse of our platform.\n• To improve our platform, features, and user experience.\n• To comply with applicable laws and legal obligations.`,
          ],
        },
        {
          id: "sharing",
          title: "Sharing Your Data",
          body: [
            `We do not sell your personal data to third parties. We may share your information only in the following circumstances:`,
            `• Service providers: Trusted third-party vendors who help us operate the platform (payment processors, email services, analytics), under strict confidentiality agreements.\n• Campaign organizers: When you donate, the organizer may receive your name and donation amount (unless you donate anonymously).\n• Legal requirements: When required by law, court order, or to protect the rights and safety of our users.\n• Business transfers: In the event of a merger or acquisition, your data may be transferred as part of the transaction.`,
          ],
        },
        {
          id: "cookies",
          title: "Cookies",
          body: [
            `We use cookies and similar tracking technologies to enhance your experience on ${brand.name}. Cookies are small files stored on your device that help us remember your preferences and understand how you use our platform.`,
            `We use the following types of cookies:\n• Essential cookies: Required for the platform to function (security and fraud prevention).\n• Analytics cookies: Help us understand how visitors interact with our platform.\n• Preference cookies: Remember your settings and preferences.`,
            `You can control cookies through your browser settings. Note that disabling certain cookies may affect the functionality of the platform.`,
          ],
        },
        {
          id: "security",
          title: "Security",
          body: [
            `Payments are processed through a secure, SSL-encrypted checkout. No method of transmission over the internet is completely secure, and we cannot guarantee absolute security.`,
            `If you believe your personal information or a donation has been compromised, please contact us immediately at ${brand.supportEmail}.`,
          ],
        },
        {
          id: "your-rights",
          title: "Your Rights",
          body: [
            `Depending on your location, you may have the following rights regarding your personal data:`,
            `• Access: Request a copy of the personal data we hold about you.\n• Correction: Request correction of inaccurate or incomplete data.\n• Deletion: Request deletion of your personal data (subject to legal obligations).\n• Opt-out: Unsubscribe from marketing communications at any time.\n• Data portability: Request your data in a portable format.`,
            `To exercise any of these rights, please contact us at ${brand.supportEmail}.`,
          ],
        },
        {
          id: "children",
          title: "Children's Privacy",
          body: [
            `${brand.name} is not directed at children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that a child under 13 has provided us with personal data, we will take steps to delete that information promptly.`,
          ],
        },
        {
          id: "changes",
          title: "Changes to This Policy",
          body: [
            `We may update this Privacy Policy from time to time to reflect changes in our practices or applicable laws. We will notify you of significant changes by posting the updated policy on this page with a new "Last Updated" date. We encourage you to review this policy periodically.`,
          ],
        },
        {
          id: "contact",
          title: "Contact Us",
          body: [
            `If you have any questions about this Privacy Policy or how we handle your data, please reach out to us at ${brand.supportEmail}.`,
          ],
        },
      ]}
    />
  ),
});
