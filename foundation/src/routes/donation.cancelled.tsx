import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { clearPendingDonation } from "@/services/checkout";
import { resolveCampaignByCode } from "@/lib/campaign-code";

const searchSchema = z.object({
  campaign_id: z.string().optional(),
  campaign: z.string().optional(),
});

export const Route = createFileRoute("/donation/cancelled")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Donation cancelled — Bright Haven Foundation" },
      { name: "description", content: "Your donation was not completed. Return to your Bright Haven Foundation campaign." },
      { property: "og:title", content: "Donation cancelled — Bright Haven Foundation" },
      { property: "og:description", content: "Your donation was not completed." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DonationCancelled,
});

function DonationCancelled() {
  const search = Route.useSearch();
  const navigate = useNavigate();

  useEffect(() => {
    clearPendingDonation();
    toast("Your donation was not completed", {
      description: "You can try again whenever you're ready.",
    });
    const campaign = resolveCampaignByCode(search.campaign_id ?? search.campaign);
    if (campaign) {
      navigate({
        to: "/campaigns/$id",
        params: { id: campaign.id },
        replace: true,
      });
    } else {
      navigate({ to: "/campaigns", replace: true });
    }
  }, [search.campaign_id, search.campaign, navigate]);

  return null;
}
