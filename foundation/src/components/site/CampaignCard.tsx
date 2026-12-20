import { Link } from "@tanstack/react-router";
import { Heart, MapPin } from "lucide-react";
import type { PublicCampaign } from "@/data/public-campaigns";
import { CampaignProgress } from "./CampaignHistory";
import { CampaignImage } from "./CampaignImage";
import { campaignCopy, campaignHasSourceOnlyCopy, categoryLabel } from "@/i18n/campaign-copy";
import { CategoryPill } from "./CategoryPill";
import { Button } from "@/components/ui/button";


export function CampaignCard({ c }: { c: PublicCampaign }) {
  const spanishAdrian = c.id === "4tjb7-ayudemos-a-adrian";

  return (
    <article
      className="card-lift group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-card shadow-soft focus-within:ring-2 focus-within:ring-primary/40"
    >
      <Link
        to="/campaigns/$id"
        params={{ id: c.id }}
        aria-label={`Open campaign: ${c.title}`}
        className="absolute inset-0 z-10 rounded-2xl focus:outline-none"
      />

      <div className="pointer-events-none relative block aspect-[16/10] overflow-hidden">
        <CampaignImage
          src={c.coverImage}
          alt={c.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <CategoryPill label={spanishAdrian ? categoryLabel(c.category, c.lang) : c.category} />

        </div>

      </div>

      <div className="pointer-events-none flex flex-1 flex-col gap-3 p-5">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-navy transition-colors group-hover:text-highlight">
          {c.title}
        </h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{c.excerpt}</p>

        <div className="mt-auto space-y-2 pt-2">
          <div className="pointer-events-auto relative z-20"><CampaignProgress id={c.id} lang={c.lang} compact /></div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {c.organizer?.location && <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {c.organizer.location}
            </span>}

          </div>
            <Button asChild className="mt-2 w-full">
              <Link
                to="/campaigns/$id"
                params={{ id: c.id }}
                className="pointer-events-auto relative z-20"
              >
                <Heart className="mr-2 h-4 w-4" /> {campaignHasSourceOnlyCopy(c.id) ? campaignCopy(c.lang, c.id).donateNow : "Donate now — save a life"}
              </Link>
            </Button>

        </div>

      </div>
    </article>
  );
}
