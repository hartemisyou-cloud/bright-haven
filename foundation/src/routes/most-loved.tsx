import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CampaignCard } from "@/components/site/CampaignCard";
import { selectHomepageCampaigns } from "@/data/homepage-campaigns";
import { publicCampaigns as campaigns } from "@/data/public-campaigns";

export const Route = createFileRoute("/most-loved")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Most Loved Campaigns — Bright Haven Foundation" },
      { name: "description", content: "Explore campaign stories seeking support." },
      { property: "og:title", content: "Most Loved Campaigns — Bright Haven Foundation" },
      { property: "og:description", content: "Explore campaigns on Bright Haven Foundation." },
    ],
  }),
  component: MostLoved,
});

export function MostLoved() {
  const featured = selectHomepageCampaigns(campaigns).slice(0, 3);
  return (
    <SiteLayout>
      <section className="bg-warm py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Campaigns" title="Explore campaigns" subtitle="Stories seeking support." />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-16 grid gap-6 md:grid-cols-3">{featured.map(c => <CampaignCard key={c.id} c={c} />)}</div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => <CampaignCard key={c.id} c={c} />)}
        </div>
      </section>
    </SiteLayout>
  );
}
