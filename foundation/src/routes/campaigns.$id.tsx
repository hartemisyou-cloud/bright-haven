import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";

import { brand } from "@/config/brand";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CampaignCard } from "@/components/site/CampaignCard";
import { CategoryPill } from "@/components/site/CategoryPill";
import { DonationSheet } from "@/components/site/DonationSheet";
import { MostDonatedBadge } from "@/components/site/MostDonatedBadge";
import { trackMeta } from "@/lib/meta-pixel";
import { campaignCode } from "@/lib/campaign-code";
import { captureAttribution } from "@/lib/attribution";
import { withoutDonate } from "@/lib/attribution-search";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { publicCampaigns as campaigns, type PublicCampaign as Campaign } from "@/data/public-campaigns";
import { CampaignProgress, CampaignDonations } from "@/components/site/CampaignHistory";
import { CampaignPurpose } from "@/components/site/CampaignPurpose";
import { campaignHistory, historicalDate } from "@/data/gofundme-history";
import { Calendar } from "lucide-react";
import { CampaignImage } from "@/components/site/CampaignImage";
import { campaignSocialImage } from "@/lib/campaign-media";
import { campaignCopy, campaignHasSourceOnlyCopy, categoryLabel } from "@/i18n/campaign-copy";
import { donationPresetsFor, minDonationFor } from "@/services/checkout";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Facebook,
  Flag,
  Heart,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  Rocket,
  Share2,
  Twitter,
} from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";



const searchSchema = z.object({
  donate: z.coerce.number().optional(),
}).passthrough();

export const Route = createFileRoute("/campaigns/$id")({
  validateSearch: searchSchema,
  loader: ({ params }): Campaign => {
    const c = campaigns.find((x) => x.id === params.id);
    if (!c) throw notFound();
    return c;
  },
  head: ({ loaderData }) => ({
    links: loaderData ? [{ rel: "canonical", href: `${brand.domain}/campaigns/${loaderData.id}` }] : [],
    meta: loaderData
      ? [
          { title: `${loaderData.title} — Bright Haven Foundation` },
          { name: "description", content: loaderData.excerpt },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.excerpt },
          { property: "og:url", content: `${brand.domain}/campaigns/${loaderData.id}` },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          ...campaignSocialImage(loaderData.coverImage),
          ...campaignSocialImage(loaderData.coverImage).map((m) => ({ name: "twitter:image", content: m.content })),
        ]
      : [{ title: "Campaign — Bright Haven Foundation" }, { name: "robots", content: "noindex" }],
  }),
  errorComponent: ({ reset }) => (
    <SiteLayout>
      <div className="mx-auto max-w-xl p-20 text-center">
        <h1 className="text-2xl font-bold text-navy">Something went wrong</h1>
        <Button className="mt-6" onClick={reset}>Try again</Button>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-navy">This campaign is no longer here</h1>
        <p className="mt-3 text-muted-foreground">
          The story you were looking for may have ended — but hundreds of others still need you today.
        </p>
        <Button asChild className="mt-8">
          <Link to="/campaigns">Find someone to save now</Link>
        </Button>
      </div>

    </SiteLayout>
  ),
  component: CampaignDetail,
});



function galleryThumbnail(src: string) {
  return src.replace(/^\/images\/lovable-(?!thumb-)([^/]+)\.[^./]+$/i, "/images/lovable-thumb-$1.webp");
}

export function CampaignDetail() {
  const c = Route.useLoaderData() as Campaign;
  const search = Route.useSearch();
  const T = campaignCopy(c.lang, c.id);
  const sourceOnlyCopy = campaignHasSourceOnlyCopy(c.id);
  const history = campaignHistory(c.id);
  const catLabel = categoryLabel(c.category, c.lang);
  const navigate = useNavigate();

  const [active, setActive] = useState(c.coverImage);
  const [visitedPhotos, setVisitedPhotos] = useState<ReadonlySet<string>>(() => new Set());
  const [amount, setAmount] = useState(50);

  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [pulseOnce, setPulseOnce] = useState(true);
  // Compact-card preset selection (mobile inline donate card)
  const [inlinePreset, setInlinePreset] = useState<number | null>(null);
  const compactCardRef = useRef<HTMLDivElement>(null);
  const bottomPanelRef = useRef<HTMLDivElement>(null);

  // Draggable photo gallery
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center" });

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      const idx = emblaApi.selectedScrollSnap();
      const photo = c.gallery[idx] ?? c.coverImage;
      setActive(photo);
      setVisitedPhotos((visited) => visited.has(photo) ? visited : new Set([...visited, photo]));
    };
    emblaApi.on("select", onSelect);
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi, c.gallery, c.coverImage]);

  useEffect(() => {
    if (!emblaApi) return;
    const idx = c.gallery.indexOf(active);
    if (idx >= 0 && emblaApi.selectedScrollSnap() !== idx) {
      emblaApi.scrollTo(idx);
    }
  }, [active, emblaApi, c.gallery]);

  // Meta: campaign view
  useEffect(() => {
    trackMeta("ViewContent", {
      customData: {
        // Neutral opaque id only: no titles/categories (may reveal health info).
        content_type: "product",
        content_ids: [campaignCode(c.id)],
        currency: "USD",
        value: 0,
      },
    });
    // Once per campaign navigation; translated titles must not re-fire it.
  }, [c.id]);

  const finalAmount = amount;
  const inlineAmount = inlinePreset ?? 0;
  const inlineAmountValid = inlineAmount >= minDonationFor(c.id);

  function openModalWithInlineAmount() {
    if (inlineAmountValid) {
      setAmount(inlineAmount);
      
    }
    setModalOpen(true);
  }

  const related = useMemo(() => {
    const sameCat = campaigns.filter((x) => x.id !== c.id && x.category === c.category);
    if (sameCat.length >= 3) {
      return { items: sameCat.slice(0, 4), sameCategory: true };
    }
    const fallback = campaigns
      .filter((x) => x.id !== c.id && !sameCat.find((s) => s.id === x.id));
    return { items: [...sameCat, ...fallback].slice(0, 4), sameCategory: false };
  }, [c.id, c.category]);

  // Auto-open modal via ?donate=1
  useEffect(() => {
    if (search.donate) {
      captureAttribution(); // before removing the drawer trigger (child effects run first)
      setModalOpen(true);
      navigate({
        href: withoutDonate(window.location),
        replace: true,
      });
    }
  }, [search.donate, c.id, navigate]);

  // Show sticky bar only when NEITHER the compact card NOR the full donation panel
  // has any part in the viewport. Small negative rootMargin adds hysteresis.
  useEffect(() => {
    const compact = compactCardRef.current;
    const bottom = bottomPanelRef.current;
    if (!compact) return;
    let compactVisible = false;
    let bottomVisible = false;
    const update = () => setShowStickyBar(!compactVisible && !bottomVisible);
    const opts: IntersectionObserverInit = { threshold: 0, rootMargin: "-8px 0px -8px 0px" };
    const io1 = new IntersectionObserver(([e]) => {
      compactVisible = e.isIntersecting;
      update();
    }, opts);
    io1.observe(compact);
    let io2: IntersectionObserver | null = null;
    if (bottom) {
      io2 = new IntersectionObserver(([e]) => {
        bottomVisible = e.isIntersecting;
        update();
      }, opts);
      io2.observe(bottom);
    }
    return () => { io1.disconnect(); io2?.disconnect(); };
  }, []);

  useEffect(() => {
    if (showStickyBar && pulseOnce) {
      const t = setTimeout(() => setPulseOnce(false), 2200);
      return () => clearTimeout(t);
    }
  }, [showStickyBar, pulseOnce]);

  function scrollToDonate() {
    bottomPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }


  const shareUrl = `${brand.domain}/campaigns/${encodeURIComponent(c.id)}`;
  const whatsappShareUrl = `https://wa.me/?${new URLSearchParams({ text: `${c.title}\n${shareUrl}` })}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: shareUrl })}`;
  const xShareUrl = `https://twitter.com/intent/tweet?${new URLSearchParams({ text: c.title, url: shareUrl })}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <SiteLayout>
      {/* Breadcrumb */}
      <div className="border-b bg-card/60">
        <nav className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto whitespace-nowrap px-4 py-3 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <Link to="/campaigns" className="hover:text-highlight">{T.campaigns}</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link
            to="/campaigns"
            search={{ category: c.category }}
            className="hover:text-highlight"
          >
            {catLabel}
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="truncate font-medium text-navy">{c.title}</span>
        </nav>
      </div>

      <section className="mx-auto max-w-7xl px-4 pb-40 pt-8 sm:px-6 lg:px-8 lg:pb-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
          {/* LEFT */}
          <div className="min-w-0">
            {/* Gallery */}
            <div className="group relative overflow-hidden rounded-2xl border bg-muted shadow-soft">
              <div ref={emblaRef} className="aspect-[4/3] w-full cursor-grab active:cursor-grabbing">
                <div className="flex h-full">
                  {(c.gallery.length ? c.gallery : [c.coverImage]).map((g, idx) => {
                    const showOriginal = idx === 0 || active === g || visitedPhotos.has(g);
                    const thumbnail = galleryThumbnail(g);
                    return (
                      <div
                        key={g}
                        className="relative flex h-full min-w-0 flex-[0_0_100%] items-center justify-center"
                      >
                        {(showOriginal || thumbnail !== g) && (
                          <CampaignImage
                            src={showOriginal ? g : thumbnail}
                            alt={`${c.title} — photo ${idx + 1}`}
                            className="h-full w-full object-contain"
                            draggable={false}
                            loading={showOriginal ? "eager" : "lazy"}
                            fetchPriority={idx === 0 ? "high" : undefined}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {c.gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => emblaApi?.scrollPrev()}
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-navy shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-white hover:text-highlight active:scale-95 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 sm:left-4 sm:p-3"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => emblaApi?.scrollNext()}
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-navy shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-white hover:text-highlight active:scale-95 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 sm:right-4 sm:p-3"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>

                  <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
                    {(c.gallery.length ? c.gallery : [c.coverImage]).map((g, idx) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => emblaApi?.scrollTo(idx)}
                        className={`h-2 w-2 rounded-full transition-all ${
                          active === g ? "w-5 bg-white" : "bg-white/50 hover:bg-white/80"
                        }`}
                        aria-label={`Go to photo ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {c.gallery.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {c.gallery.map((g) => (
                  <button
                    key={g}
                    onClick={() => setActive(g)}
                    className={`h-20 w-28 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                      active === g ? "border-primary" : "border-transparent hover:border-primary/40"
                    }`}
                  >
                    <CampaignImage
                      src={galleryThumbnail(g)}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Header */}
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <CategoryPill label={c.category} display={catLabel} />

            </div>
            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-navy sm:text-4xl lg:text-5xl">
              {c.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {c.organizer.location && <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {c.organizer.location}
              </span>}
              {history?.createdAt && <span className="inline-flex items-center gap-1"><Calendar className="h-4 w-4" />{T.created} <time data-no-translate dateTime={history.createdAt}>{historicalDate(history.createdAt, c.lang)}</time></span>}
            </div>

            {/* Mobile-only compact donation summary card */}
            <div ref={compactCardRef} className="mt-6 lg:hidden">
              <div className="rounded-2xl border bg-card p-5 shadow-lift">
                <CampaignProgress id={c.id} lang={c.lang} />
                {/* Preset amounts */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {donationPresetsFor(c.id).map((v) => {
                    const selected = inlinePreset === v;
                    return (
                      <Button
                        variant="outline"
                        key={v}
                        type="button"
                        onClick={() => {
                          setInlinePreset(v);
                        }}
                        className={`relative flex-1 min-w-[calc(33.333%-0.5rem)] rounded-full border px-3 py-2 text-sm font-semibold transition-colors ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground shadow-soft"
                            : "border-border bg-background text-navy hover:border-primary/50"
                        }`}
                      >
                        {v === 50 && <MostDonatedBadge label="Most donated" />}
                        ${v}
                      </Button>
                    );
                  })}
                </div>

                <CampaignPurpose id={c.id} lang={c.lang} />
                <Button
                  size="lg"
                  className="mt-4 w-full"
                  onClick={openModalWithInlineAmount}
                >
                  <Heart className="mr-2 h-4 w-4" />
                  {inlineAmountValid ? T.donateAmount(inlineAmount) : T.donateNow}
                </Button>
                <div data-no-translate lang="en" className="mt-3 space-y-1 text-center text-xs leading-relaxed text-muted-foreground">
                  <p className="flex items-center justify-center gap-1.5"><Lock className="h-3 w-3 shrink-0" /> {T.secureLine}</p>
                  <p>{T.secureDetails}</p>
                </div>
              </div>
            </div>

            {/* Organizer strip */}
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <CampaignImage
                  src={c.organizer.avatar}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-primary/20"
                />
                <div className="min-w-0">
                  <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    {T.organizedBy}
                  </div>
                  <div className="truncate text-base font-semibold text-navy">{c.organizer.name}</div>
                  {c.organizer.location && <div className="truncate text-xs text-muted-foreground">
                    {c.organizer.location}
                  </div>}
                </div>
              </div>
              {c.beneficiary && (
                <div className="rounded-xl bg-primary/5 px-4 py-3 text-xs sm:max-w-[220px]">
                  <div className="font-semibold text-navy">{T.beneficiary}</div>
                  <div className="text-muted-foreground">
                    {c.beneficiary.name}{c.beneficiary.relationship && ` — ${c.beneficiary.relationship}`}
                  </div>
                </div>
              )}
            </div>

            {/* Story with mobile Read more */}
            <div className="mt-10 max-w-[68ch]">
              <h2 className="font-serif text-2xl font-bold text-navy">{T.storyTitle}</h2>
              <div className="relative mt-4">
                <div
                  className={`space-y-5 overflow-hidden transition-[max-height] duration-300 lg:!max-h-none ${
                    storyExpanded ? "max-h-none" : "max-h-[320px]"
                  }`}
                >
                  {(c.story.length ? c.story : [c.excerpt]).map((p, i) => {
                    const showInlineImages = true;
                    return (
                      <div key={i}>
                        <p className="text-[17px] leading-[1.7] text-foreground">{p}</p>
                        {showInlineImages && c.storyImages && c.storyImages[0] && i === Math.floor(c.story.length / 3) && (
                          <CampaignImage
                            src={c.storyImages[0]}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="my-6 h-auto w-full rounded-2xl border object-contain shadow-soft"
                          />
                        )}
                        {showInlineImages && c.storyImages && c.storyImages[1] && i === Math.floor((c.story.length * 2) / 3) && (
                          <CampaignImage
                            src={c.storyImages[1]}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="my-6 h-auto w-full rounded-2xl border object-contain shadow-soft"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                {!storyExpanded && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent lg:hidden" />
                )}
              </div>
              <div className="mt-4 flex justify-center lg:hidden">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStoryExpanded((v) => !v)}
                  className="rounded-full"
                >
                  {storyExpanded ? T.showLess : T.readMore}
                  <ChevronDown className={`ml-1.5 h-4 w-4 transition-transform ${storyExpanded ? "rotate-180" : ""}`} />
                </Button>
              </div>
            </div>

            <CampaignDonations id={c.id} lang={c.lang} />
            <div className="mt-10 text-right">
              <button
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
              >
                <Flag className="h-3.5 w-3.5" /> {T.reportCampaign}
              </button>
            </div>
          </div>

          {/* RIGHT sticky */}
          <aside className="min-w-0" ref={bottomPanelRef}>
            <div className="sticky top-24 space-y-6">
              {/* Donation panel */}
              <div className="rounded-2xl border bg-card p-6 shadow-lift">
                <div className="flex items-baseline gap-2">
                  <Heart className="h-5 w-5 text-highlight" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {T.giveNow}
                  </span>
                </div>
                <div className="mt-2"><CampaignProgress id={c.id} lang={c.lang} /></div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {donationPresetsFor(c.id).map((v) => {
                    return (
                      <Button
                        variant="outline"
                        key={v}
                        onClick={() => setAmount(v)}
                        className={`relative rounded-xl border p-3 text-sm font-semibold transition-colors ${
                          amount === v
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        {v === 50 && <MostDonatedBadge label="Most donated" />}
                        ${v}
                      </Button>
                    );
                  })}
                </div>
                <CampaignPurpose id={c.id} lang={c.lang} />
                <Button size="lg" className="mt-4 w-full" onClick={() => setModalOpen(true)}>
                  <Heart className="mr-2 h-4 w-4" /> {T.donateAmount(finalAmount || 0)}
                </Button>


                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="lg" className="mt-2 w-full">
                      <Share2 className="mr-2 h-4 w-4" /> {T.shareCta}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-56 p-2">
                    <ShareRow icon={<Link2 className="h-4 w-4" />} label={copied ? T.copied : T.copyLink} onClick={copyLink} />
                    <ShareRow icon={<MessageCircle className="h-4 w-4" />} label="WhatsApp" href={whatsappShareUrl} />
                    <ShareRow icon={<Facebook className="h-4 w-4" />} label="Facebook" href={facebookShareUrl} />
                    <ShareRow icon={<Twitter className="h-4 w-4" />} label="X" href={xShareUrl} />
                  </PopoverContent>
                </Popover>

                <div data-no-translate lang="en" className="mt-4 space-y-1 text-center text-xs leading-relaxed text-muted-foreground">
                  <p className="flex items-center justify-center gap-1.5"><Lock className="h-3 w-3 shrink-0" /> {T.secureLine}</p>
                  <p>{T.secureDetails}</p>
                </div>

              </div>


              {/* (Recent donors merged into the left-column "Recent donations" section.) */}

            </div>
          </aside>
        </div>

        {/* Related */}
        {related.items.length > 0 && (
          <div className="mt-20">
            <h2 className="font-serif text-2xl font-bold text-navy sm:text-3xl">{T.relatedTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {related.sameCategory ? T.relatedSameCat(catLabel) : T.relatedOther}
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {related.items.map((r) => <CampaignCard key={r.id} c={r} />)}
            </div>
          </div>
        )}

        <div className="mt-20 border-t border-border/70 pt-16 sm:pt-20">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-highlight">
              <Heart className="h-7 w-7" strokeWidth={2.25} />
            </div>
            <h2 className="mt-5 font-serif text-3xl font-bold text-navy sm:text-4xl">
              {T.ctaTitle}
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              {T.ctaBody}
            </p>
            <div className="mt-6">
              <Button asChild size="lg" variant="secondary" className="px-6">
                <Link to="/start/yourself">
                  <Rocket className="mr-2 h-4 w-4" /> {T.ctaBtn}
                </Link>
              </Button>
            </div>


          </div>
        </div>

      </section>

      {/* Mobile floating donate card */}
      <div
        aria-hidden={!showStickyBar || modalOpen}
        className={`fixed inset-x-0 bottom-0 z-40 lg:hidden transition-[transform,opacity] ${
          showStickyBar && !modalOpen
            ? "translate-y-0 scale-100 opacity-100 duration-[280ms] ease-out"
            : "pointer-events-none translate-y-[110%] scale-[0.97] opacity-0 duration-200 ease-in"
        }`}
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0px)" }}
      >
        <div
          className="attention-pulse mx-3 mb-3 flex items-stretch gap-3 rounded-[20px] bg-gradient-to-b from-white to-[hsl(35_40%_97%)] px-3 py-3 shadow-[0_8px_30px_rgba(22,50,79,0.18)] backdrop-blur"
        >
          <button
            onClick={scrollToDonate}
            className="min-w-0 flex-1 rounded-lg text-left"
            aria-label={T.scrollToDonate}
          >
            {/* Title line */}
            <div className="flex min-w-0 items-center gap-1.5">
              <h3 className="min-w-0 truncate font-serif text-[15px] font-bold leading-tight text-navy">
                {c.title}
              </h3>
            </div>
            {/* Organizer line */}
            <div className="mt-1 flex items-center gap-1.5">
              <CampaignImage
                src={c.organizer.avatar}
                alt=""
                className="h-5 w-5 shrink-0 rounded-full object-cover ring-1 ring-primary/20"
              />
              <p className="min-w-0 flex-1 truncate text-[11px] leading-tight text-muted-foreground">
                {T.forWord} <span className="text-navy">{c.beneficiary?.name ?? c.title}</span> · {T.byWord}{" "}
                <span className="text-navy">{c.organizer.name}</span>
              </p>
            </div>
          </button>
          <Button
            size="lg"
            onClick={openModalWithInlineAmount}
            className={`min-h-[52px] self-center px-4 ${sourceOnlyCopy ? "max-w-[180px] whitespace-normal text-center text-xs" : ""} shadow-[0_4px_14px_rgba(242,107,91,0.4)] ${pulseOnce ? "animate-pulse" : ""}`}
          >
            <Heart className="mr-1.5 h-4 w-4" />
            {inlineAmountValid ? T.donateShort(inlineAmount) : T.donate}
          </Button>
        </div>
      </div>


      <DonationSheet
        open={modalOpen}
        onOpenChange={setModalOpen}
        campaignId={c.id}
        campaignTitle={c.title}
        campaignThumb={c.coverImage}
        campaignCategory={c.category}
        initialAmount={finalAmount || 50}
        lang={c.lang}
      />


      <ReportModal open={reportOpen} onOpenChange={setReportOpen} lang={c.lang} />
    </SiteLayout>
  );
}

type ShareRowProps = { icon: React.ReactNode; label: string } & (
  | { href: string; onClick?: never }
  | { href?: never; onClick: () => void }
);

function ShareRow({ icon, label, href, onClick }: ShareRowProps) {
  const className = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-navy hover:bg-primary/5";

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {icon} {label}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {icon} {label}
    </button>
  );
}

function ReportModal({ open, onOpenChange, lang }: { open: boolean; onOpenChange: (v: boolean) => void; lang?: "en" | "es" }) {
  const T = campaignCopy(lang);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setTimeout(() => { setSent(false); setReason(""); setDetails(""); }, 200); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{T.reportTitle}</DialogTitle>
        </DialogHeader>
        {sent ? (
          <div className="py-4 text-center">
            <p className="text-sm text-muted-foreground">
              {T.reportThanks}
            </p>
            <Button className="mt-6 w-full" onClick={() => onOpenChange(false)}>{T.close}</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-navy">{T.reason}</label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="mt-1"><SelectValue placeholder={T.selectReason} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="fraud">{T.reasonFraud}</SelectItem>
                  <SelectItem value="misleading">{T.reasonMisleading}</SelectItem>
                  <SelectItem value="inappropriate">{T.reasonInappropriate}</SelectItem>
                  <SelectItem value="duplicate">{T.reasonDuplicate}</SelectItem>
                  <SelectItem value="other">{T.reasonOther}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-navy">{T.reportDetails}</label>
              <Textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={4} className="mt-1" />
            </div>
            <Button className="w-full" disabled={!reason} onClick={() => setSent(true)}>
              {T.submitReport}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
