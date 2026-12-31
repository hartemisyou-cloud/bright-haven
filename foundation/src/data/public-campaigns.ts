import { campaigns, type Campaign } from "./mockData";
import { liviaCampaign } from "./livia-campaign";
import { publicNarrativeParagraphs } from "./campaign-narrative";
import { publicCampaignImage } from "@/lib/campaign-media";

/** Financial/history fields are deliberately absent until primary provenance is validated. */
export type PublicCampaign = Pick<Campaign, "id" | "title" | "excerpt" | "story" | "storyImages" | "category" | "coverImage" | "gallery" | "beneficiary" | "featured" | "lang"> & {
  organizer: Pick<Campaign["organizer"], "name" | "avatar" | "location">;
};

// Source-note campaign IDs; no financial provenance is inferred from these narrative notes.

export function toPublicCampaign(c: Campaign): PublicCampaign {
  return {
    id: c.id, title: c.title, excerpt: c.excerpt, story: publicNarrativeParagraphs(c.story),
    storyImages: c.storyImages?.map(publicCampaignImage), category: c.category, coverImage: publicCampaignImage(c.coverImage),
    gallery: c.gallery.map(publicCampaignImage), beneficiary: c.beneficiary, featured: c.featured, lang: c.lang,
    organizer: { name: c.organizer.name, avatar: publicCampaignImage(c.organizer.avatar), location: c.organizer.location },
  };
}

export const publicCampaigns = [liviaCampaign, ...campaigns.map(toPublicCampaign)];
