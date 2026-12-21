import { createFileRoute } from "@tanstack/react-router";
import { StartWizard } from "@/components/site/StartWizard";

export const Route = createFileRoute("/start/family")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Start a Campaign for Friends & Family — Bright Haven Foundation" },
      { name: "description", content: "Rally support for someone close to you going through a hard time." },
      { property: "og:title", content: "Start a Campaign for Friends & Family — Bright Haven Foundation" },
      { property: "og:description", content: "Fundraise on behalf of a loved one." },
    ],
  }),
  component: () => <StartWizard variant="family" heading="Start a campaign for someone close" />,
});
