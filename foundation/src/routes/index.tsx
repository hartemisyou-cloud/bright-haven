import { createFileRoute, Link } from "@tanstack/react-router";
import { brand } from "@/config/brand";
import { useMemo, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { TrustStrip } from "@/components/site/TrustStrip";
import { BrandWatermark } from "@/components/site/BrandWatermark";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CampaignCard } from "@/components/site/CampaignCard";
import { CTABanner } from "@/components/site/CTABanner";
import { Button } from "@/components/ui/button";
import { publicCampaigns as campaigns } from "@/data/public-campaigns";
import { CampaignImage } from "@/components/site/CampaignImage";
import { homepagePriorityRank, selectHomepageCampaigns } from "@/data/homepage-campaigns";
import { ArrowRight, Building2, HandCoins, HandHeart, Heart, HeartHandshake, Search, ShieldCheck, Sparkles, Sprout } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.domain}/` }],
    meta: [
      { property: "og:url", content: `${brand.domain}/` },
      { title: "Bright Haven Foundation — Save a life today. One donation is all it takes." },
      { name: "description", content: "Explore campaign stories and choose a cause to support through Bright Haven Foundation." },
      { property: "og:title", content: "Bright Haven Foundation — Save a life today." },
      { property: "og:description", content: "Explore campaign stories and choose a cause to support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const HERO_TABS = ["All", "Children & Family", "Animals & Pets", "Health", "Disaster Relief"] as const;

export function Home() {
  const [tab, setTab] = useState<(typeof HERO_TABS)[number]>("All");

  const trending = useMemo(
    () =>
      campaigns
        .filter((c) => tab === "All" || c.category === tab)
        .slice()
        .sort((a, b) => homepagePriorityRank(a.id) - homepagePriorityRank(b.id))
        .slice(0, 8),
    [tab],
  );
  const david = campaigns.find(c => c.id === "david-mobility");
  const featured = useMemo(() => selectHomepageCampaigns(campaigns), []);

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-warm">
          <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-sunrise opacity-30 blur-3xl" />
        </div>
        <BrandWatermark
          tone="light"
          size={640}
          className="pointer-events-none absolute left-0 top-1/2 z-[1] -translate-x-1/2 -translate-y-1/2 opacity-80"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Sparkles className="h-3.5 w-3.5" /> Real people. Real emergencies. Right now.
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-[1.05] text-navy sm:text-5xl lg:text-6xl">
                Someone will not survive the wait. You can change that in 60 seconds.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground">
                These are not statistics. They are real families out of money, out of options and out of time. If nobody gives today, treatments stop, surgeries are cancelled and people are sent home to get worse. Your donation is the difference. Give now — tomorrow can be too late.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/campaigns">
                    <Heart className="mr-2 h-4 w-4" /> Donate now — save a life
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/start/yourself">Start a campaign — get help fast</Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-5 text-sm text-muted-foreground">
                <Link to="/help-center" className="inline-flex items-center gap-2 hover:underline"><ShieldCheck className="h-4 w-4 text-success" />Help center</Link>
                <Link to="/refund-policy" className="inline-flex items-center gap-2 hover:underline"><HandHeart className="h-4 w-4 text-highlight" />Refund information</Link>
              </div>
            </div>

            {/* Hero card preview */}
            {david && <div className="relative sm:mb-10 lg:mb-0">
              <Link to="/campaigns/$id" params={{ id: david.id }} className="block rounded-3xl border bg-card p-4 pb-10 shadow-lift">
                <CampaignImage
                  src={david.coverImage}
                  alt={david.title}
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
                <div className="p-4">
                  <div className="text-xs font-semibold uppercase tracking-widest text-highlight">Mobility</div>
                  <div className="mt-1 text-lg font-bold text-navy">{david.title}</div>
                </div>
              </Link>
              <Link to="/campaigns/$id" params={{ id: david.id }} className="absolute top-full left-4 mt-3 hidden rounded-2xl border bg-card p-4 shadow-lift sm:block lg:-left-6">
                <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/15 text-success"><Heart className="h-5 w-5" /></div><div><div className="text-sm font-semibold text-navy">{david.title}</div><div className="text-xs text-muted-foreground">walking with David — will you?</div></div></div>
              </Link>
            </div>}
          </div>
          <div className="relative mt-14">
            <TrustStrip />
          </div>
        </div>
      </section>

      {/* TRENDING */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">

        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="They need you this week"
            title="Families running out of time — right now"
            subtitle="These aren't statistics. They're neighbors fighting for their lives, their homes, their kids. Pick one. Save one."
          />
          <Link to="/campaigns" className="inline-flex items-center gap-1 text-sm font-semibold text-highlight hover:underline">
            See every campaign <ArrowRight className="h-4 w-4" />
          </Link>

        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {HERO_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                tab === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-navy hover:border-primary/50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trending.slice(0, 4).map((c) => (
            <CampaignCard key={c.id} c={c} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="60 seconds. One life."
            title="Three steps between you and someone's miracle"
            subtitle="No account. No hoops. No excuses. Just impact — the moment you decide to act."
          />

          <div className="relative mt-14">
            {/* Desktop connector */}
            <svg
              className="pointer-events-none absolute inset-x-0 top-10 hidden md:block"
              height="80"
              viewBox="0 0 800 80"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 140 40 Q 270 -10 400 40 T 660 40"
                stroke="var(--teal)"
                strokeWidth="2"
                strokeDasharray="6 6"
                fill="none"
                opacity="0.35"
              />
            </svg>

            <div className="grid gap-10 md:grid-cols-3">
              {[
                { n: "01", Icon: HandHeart, t: "Choose someone to save", d: "Browse campaign stories. Choose a cause to support.", tint: "bg-primary-soft text-highlight" },
                { n: "02", Icon: HandCoins, t: "Give what you can — right now", d: "Choose one of the available amounts and continue to secure checkout.", tint: "bg-teal-soft text-teal" },
                { n: "03", Icon: Sprout, t: "See the life you changed", d: "Keep your payment receipt and contact us with questions about your contribution.", tint: "bg-navy/10 text-navy" },

              ].map(({ n, Icon, t, d, tint }, i) => (
                <div
                  key={n}
                  className="relative animate-in fade-in slide-in-from-bottom-2 rounded-2xl border bg-background p-8 shadow-soft"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <div className="relative inline-flex">
                    <span className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${tint}`}>
                      <Icon className="h-7 w-7" strokeWidth={2} />
                    </span>
                    <span className="absolute -right-1 -top-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-navy px-1.5 text-[10px] font-bold text-white shadow-soft">
                      {n}
                    </span>
                  </div>
                  <div className="mt-5 h-0.5 w-8 rounded-full bg-teal/60" aria-hidden="true" />
                  <h3 className="mt-4 font-serif text-xl font-bold text-navy">{t}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* FEATURED */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Hand-picked. High impact." title="Campaigns where your dollar goes furthest" />
          <Link to="/campaigns" className="text-sm font-semibold text-highlight hover:underline">
            See every campaign →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => (
            <CampaignCard key={c.id} c={c} />
          ))}
        </div>
      </section>

      {/* START A CAMPAIGN */}
      <section id="start" className="bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Your fight, our fight"
            title="Who are you fighting for?"
            subtitle="Share your story and ask for support."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                to: "/start/yourself" as const,
                title: "For yourself",
                desc: "Facing a medical bill, an emergency, a dream that can't wait? Ask. People want to help — they just need to know.",
                Icon: Heart,
                tint: "bg-primary-soft text-highlight",
                accent: "bg-[var(--primary)]",
              },
              {
                to: "/start/family" as const,
                title: "For someone you love",
                desc: "When they can't ask for themselves, you can. Rally the community that will show up when it matters most.",
                Icon: HeartHandshake,
                tint: "bg-teal-soft text-teal",
                accent: "bg-[var(--teal)]",
              },
              {
                to: "/start/business" as const,
                title: "For a mission",
                desc: "Schools, nonprofits, teams, congregations — turn your cause into a movement your community backs today.",
                Icon: Building2,
                tint: "bg-navy/10 text-navy",
                accent: "bg-[var(--navy)]",
              },

            ].map(({ to, title, desc, Icon, tint, accent }) => (
              <Link
                key={to}
                to={to}
                className="group relative flex flex-col overflow-hidden rounded-[20px] border bg-background p-8 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lift"
              >
                <span className={`absolute inset-x-0 top-0 h-1 ${accent}`} aria-hidden="true" />
                <span className={`inline-flex h-14 w-14 items-center justify-center rounded-full ${tint}`}>
                  <Icon className="h-6 w-6" strokeWidth={2} />
                </span>
                <h3 className="mt-5 font-serif text-2xl font-bold text-navy">{title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{desc}</p>
                <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border-2 border-navy px-4 py-2 text-sm font-semibold text-navy transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  Start now — it's free <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <CTABanner
          title="Someone could lose everything this week. You can stop it today."
          subtitle="They don't need a miracle — they need one person to stop scrolling and give. Be that person before it's too late."
          buttonLabel="Save a life now — donate"
          to="/campaigns"
        />

      </section>
    </SiteLayout>
  );
}
