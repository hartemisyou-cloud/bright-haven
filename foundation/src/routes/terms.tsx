import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { brand } from "@/config/brand";
import { refundPolicy } from "@/config/refund-policy";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `Terms of Use — ${brand.name}` },
      { name: "description", content: `Please read these terms carefully before using ${brand.name}. By accessing our platform, you agree to be bound by these terms.` },
      { property: "og:title", content: `Terms of Use — ${brand.name}` },
      { property: "og:description", content: `Please read these terms carefully before using ${brand.name}.` },
      { name: "twitter:title", content: `Terms of Use — ${brand.name}` },
      { name: "twitter:description", content: `Please read these terms carefully before using ${brand.name}.` },
    ],
  }),
  component: () => (
    <LegalPage
      title="Terms of Use"
      updated="November 12, 2026"
      sections={[
        {
          id: "acceptance",
          title: "Acceptance of Terms",
          body: [
            `By accessing or using the ${brand.name} platform ("Platform"), you agree to be bound by these Terms of Use ("Terms"). If you do not agree to these Terms, you may not access or use the Platform. These Terms apply to all visitors, users, campaign organizers, and donors.`,
          ],
        },
        {
          id: "eligibility",
          title: "Eligibility",
          body: [
            `You must be at least 18 years old to make a donation or start a campaign on ${brand.name}. By using the Platform, you represent and warrant that you meet this requirement. If you are under 18, you may only use the Platform under the supervision of a parent or legal guardian.`,
          ],
        },
        {
          id: "using-platform",
          title: "Using the Platform",
          body: [
            `${brand.name} is built to be simple and frictionless. You do not need to create an account, register, or set a password to make a donation. To support a cause, you simply choose a campaign, select a donation amount, and complete a secure checkout — nothing else is required.`,
            `Because we do not operate user accounts, logins, or donor dashboards, we recommend keeping the confirmation email and receipt you receive after each donation. If you ever have a question about a contribution, our support team can assist you using the details you provide — see our Refund & Cancellation Policy and Contact page.`,
            `Campaign organizers may be asked to verify their identity and the details of their fundraiser before funds are released. ${brand.name} reserves the right to request additional information, and to suspend, remove, or restrict access to any campaign or to the Platform in cases of suspected fraud, misuse, or violation of these Terms.`,
          ],
        },
        {
          id: "campaign-rules",
          title: "Campaign Rules",
          body: [
            `All campaigns created on ${brand.name} must comply with our community guidelines. By creating a campaign, you agree that:`,
            `• All information provided is truthful, accurate, and not misleading.\n• You have the legal right to raise funds for the stated purpose.\n• Funds raised will be used solely for the purpose described in the campaign.\n• You will provide updates to donors as the campaign progresses.\n• Your campaign does not violate any applicable laws or regulations.`,
            `Prohibited campaigns include, but are not limited to: campaigns promoting illegal activities, hate speech, violence, discrimination, or fraudulent purposes. ${brand.name} reserves the right to remove any campaign that violates these rules without prior notice.`,
          ],
        },
        {
          id: "donations",
          title: "Donations",
          body: [
            `Donations made through ${brand.name} are voluntary contributions intended to support the cause described in each campaign. The current checkout creates one-time payments processed through a secure checkout; it does not create new recurring contributions. For questions or cancellation requests about a previously established recurring contribution, contact us.`,
            `By making a donation, you acknowledge and agree that:`,
            `• You are entitled to a ${refundPolicy.refundPercentage}% refund if the campaign does not reach its goal or is found to be fraudulent. Contact us to request a refund; our team verifies the payment and campaign condition before processing it.\n• Other refund requests are reviewed on a case-by-case basis as described in our Refund & Cancellation Policy.\n• For any legacy recurring contribution, contact us to request cancellation of future charges. Previously processed charges remain subject to our Refund & Cancellation Policy.\n• ${brand.name} does not guarantee any specific outcome, timeline, or result for any campaign, fundraiser, or beneficiary, and does not guarantee that a campaign will reach its fundraising goal.\n• Donations are tax-deductible only where the receiving campaign or organization qualifies under applicable law. We encourage you to consult a tax advisor regarding your specific situation.`,
            `We take donor protection seriously. ${refundPolicy.notice} For duplicate charges, an incorrect amount, payment or technical errors, or unauthorized transactions, we review requests individually. Please contact us first with any concern. Full details on eligibility and how to request a refund are available in our Refund & Cancellation Policy.`,
          ],
        },
        {
          id: "prohibited",
          title: "Prohibited Conduct",
          body: [
            `When using ${brand.name}, you agree not to:`,
            `• Create false, misleading, or fraudulent campaigns.\n• Harass, threaten, or harm other users.\n• Upload content that is defamatory, obscene, or violates intellectual property rights.\n• Use automated tools (bots, scrapers) to access or collect data from the Platform.\n• Attempt to gain unauthorized access to any part of the Platform.\n• Engage in any activity that disrupts or interferes with the Platform's operation.\n• Abuse the donation or refund process, or file fraudulent payment disputes or chargebacks.`,
          ],
        },
        {
          id: "ip",
          title: "Intellectual Property",
          body: [
            `All content on the ${brand.name} Platform — including logos, text, graphics, and software — is the property of ${brand.name} and protected by applicable intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission.`,
            `By submitting content (campaign descriptions, photos, etc.) to the Platform, you grant ${brand.name} a non-exclusive, royalty-free license to use, display, and distribute that content in connection with the Platform.`,
          ],
        },
        {
          id: "liability",
          title: "Limitation of Liability",
          body: [
            `To the fullest extent permitted by law, ${brand.name} shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Platform, including but not limited to loss of funds, data, or reputation.`,
            `${brand.name} acts as a platform intermediary and is not responsible for the actions, conduct, or representations of campaign organizers or donors.`,
            `${brand.name} does not guarantee specific outcomes, timelines, or results related to any charitable initiative, fundraiser, or beneficiary. The Platform is provided on an "as is" and "as available" basis, and your use of it is at your own discretion and risk.`,
          ],
        },
        {
          id: "termination",
          title: "Termination",
          body: [
            `${brand.name} reserves the right to suspend or terminate your access to the Platform at any time, with or without notice, for any reason, including violation of these Terms. Upon termination, your right to use the Platform will immediately cease.`,
          ],
        },
        {
          id: "governing-law",
          title: "Governing Law",
          body: [
            `These Terms are governed by and construed in accordance with the laws of the United States. Any disputes arising from these Terms or your use of the Platform shall be subject to the exclusive jurisdiction of the courts located in the United States.`,
          ],
        },
        {
          id: "changes",
          title: "Changes to These Terms",
          body: [
            `${brand.name} reserves the right to update these Terms at any time. We will notify users of significant changes by posting the updated Terms on this page with a revised "Last Updated" date. Your continued use of the Platform after such changes constitutes acceptance of the new Terms.`,
          ],
        },
        {
          id: "contact",
          title: "Contact Us",
          body: [
            `If you have any questions about these Terms of Use, please contact us at ${brand.supportEmail}.`,
          ],
        },
      ]}
    />
  ),
});
