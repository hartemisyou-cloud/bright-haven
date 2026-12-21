import { createFileRoute } from "@tanstack/react-router";
import { StartWizard } from "@/components/site/StartWizard";

export const Route = createFileRoute("/start/yourself")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Start a Campaign for Yourself — Bright Haven Foundation" },
      { name: "description", content: "Share a fundraiser for yourself, your pet, or a personal project." },
      { property: "og:title", content: "Start a Campaign for Yourself — Bright Haven Foundation" },
      { property: "og:description", content: "Launch your fundraiser on Bright Haven Foundation in a few minutes." },
    ],
  }),
  component: () => <StartWizard variant="yourself" heading="Start a campaign for yourself" />,
});
