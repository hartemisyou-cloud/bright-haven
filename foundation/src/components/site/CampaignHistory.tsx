import { useState } from "react";
import { Crown, Clock, HandHeart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "./ProgressBar";
import { campaignHistory, historicalAmount, historicalDate, donationHighlights, type HistoricalDonation } from "@/data/gofundme-history";
import { preservedDonations } from "@/data/preserved-donations";
import { campaignCopy } from "@/i18n/campaign-copy";

export function CampaignProgress({ id, lang = "en", compact = false }: { id: string; lang?: string; compact?: boolean }) {
  const h = campaignHistory(id); if (!h) return null;
  const pct = Math.min(100, Math.round(h.raised / h.goal * 100));
  return <div className={compact ? "space-y-2" : "space-y-3 font-sans tracking-normal"} data-campaign-history={id}>
    <div className={compact ? "flex flex-wrap items-baseline gap-2" : "leading-5"}><span className={compact ? "text-sm font-semibold text-navy" : "block text-3xl font-bold leading-9 text-fundraising-foreground"}>{historicalAmount(h.raised, h.currency, lang)}</span><span className={compact ? "text-sm text-muted-foreground" : "block text-sm leading-5 text-muted-foreground"}>{lang === "es" ? "recaudados · meta" : "raised · goal"} {historicalAmount(h.goal, h.currency, lang)}</span></div>
    <ProgressBar value={h.raised} max={h.goal} className={compact ? undefined : "[&>div]:bg-fundraising-track [&>div>div]:bg-fundraising-fill"} />
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs leading-4 text-muted-foreground"><span className={`font-semibold ${compact ? "text-navy" : "text-fundraising-foreground"}`}>{pct}% {lang === "es" ? "financiado" : "funded"}</span><span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5 shrink-0" />{h.donationCount.toLocaleString(lang === "es" ? "es-ES" : "en-US")} {lang === "es" ? "personas ya donaron" : "people already gave"}</span></div>
  </div>;
}
export function CampaignDonations({ id, lang = "en" }: { id: string; lang?: string }) {
  const [limit, setLimit] = useState(6);
  const h = campaignHistory(id);
  const donations = h?.donations.length ? h.donations : preservedDonations(id);
  if (!donations.length) return null;
  const es = lang === "es";
  const T = campaignCopy(es ? "es" : "en");
  const donationCount = (h?.donationCount ?? donations.length).toLocaleString(es ? "es-ES" : "en-US");
  const { largest, latest } = donationHighlights(donations);
  const name = (d: HistoricalDonation) => d.anonymous ? es ? "Anónimo" : "Anonymous" : d.name;
  const detail = (d: HistoricalDonation) => <><div className="flex flex-wrap items-baseline justify-between gap-2"><span data-no-translate={d.anonymous ? undefined : ""} className="min-w-0 break-words text-sm font-semibold text-navy">{name(d)}</span><span data-no-translate className="shrink-0 text-sm font-bold text-teal">{historicalAmount(d.amount, d.currency, lang)}</span></div>{d.donatedAt && <time data-no-translate dateTime={d.donatedAt} className="text-xs text-muted-foreground">{historicalDate(d.donatedAt, lang)}</time>}{d.message && <p className="mt-0.5 text-xs italic leading-5 text-muted-foreground">&ldquo;{d.message}&rdquo;</p>}</>;
  return <section className="mt-12" data-historical-donations={id}>
    <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-navy"><HandHeart className="h-6 w-6 shrink-0 text-teal" />{es ? "Personas que ya están ayudando" : "People already stepping up"}</h2>{h && <span className="rounded-full bg-teal-soft px-2.5 py-1 text-xs font-semibold text-teal">{h.donationCount.toLocaleString(es ? "es-ES" : "en-US")} {es ? "donaciones" : "donations"}</span>}</div>
    <div className="mt-5 grid gap-3 sm:grid-cols-2">{[{d: largest, Icon: Crown, label: T.topDonation, iconClass: "bg-primary/10 text-highlight"}, {d: latest, Icon: Clock, label: T.mostRecent, iconClass: "bg-teal-soft text-teal"}].map(({d, Icon, label, iconClass}) => d && <div key={label} className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft"><div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconClass}`}><Icon className="h-5 w-5" /></div><div className="min-w-0 flex-1"><div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</div>{detail(d)}</div></div>)}</div>
    <ul className="mt-6 divide-y divide-border rounded-2xl border bg-card shadow-soft">{donations.slice(0, limit).map((d,i) => <li key={i}
 className="flex items-center gap-3 px-4 py-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-navy">{d.anonymous ? "A" : d.name.charAt(0).toUpperCase()}</div><div className="min-w-0 flex-1">{detail(d)}</div></li>)}</ul>
    {donations.length > 6 && <div className="mt-3 text-center"><Button variant="ghost" size="sm" className="rounded-full" onClick={() => setLimit(limit >= donations.length ? 6 : donations.length)}>{limit >= donations.length ? T.showLess : T.seeAll(donations.length.toLocaleString(lang === "es" ? "es-ES" : "en-US"))}</Button></div>}
  </section>;
}
