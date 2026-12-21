import { createFileRoute } from "@tanstack/react-router";
import { StartWizard } from "@/components/site/StartWizard";

export const Route = createFileRoute("/start/business")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Start a Business or Nonprofit Campaign — Bright Haven Foundation" },
      { name: "description", content: "Raise funds on behalf of a company, school, or institution." },
      { property: "og:title", content: "Start a Business or Nonprofit Campaign — Bright Haven Foundation" },
      { property: "og:description", content: "Launch a fundraiser for your organization." },
    ],
  }),
  component: () => <StartWizard variant="business" heading="Start a campaign for your organization" />,
});
