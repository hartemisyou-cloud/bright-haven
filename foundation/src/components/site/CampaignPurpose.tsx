import { publicCampaigns } from "@/data/public-campaigns";
/** Approved appeal summary, independent of the selected payment amount. */
export function CampaignPurpose({ id, lang = "en" }: { id: string; lang?: string }) {
  const c = publicCampaigns.find(c => c.id === id); if (!c?.excerpt) return null;
  return <div className="mt-3 rounded-xl border bg-teal-soft px-3 py-2.5"><div className="text-[10px] font-bold uppercase tracking-widest text-fundraising-foreground">{lang === "es" ? "Tu contribución" : "Your contribution"}</div><p className="mt-0.5 text-[13px] font-medium leading-snug text-navy">{c.excerpt}</p></div>;
}
