import { CampaignPurpose } from "./CampaignPurpose";
import { MostDonatedBadge } from "./MostDonatedBadge";
import { CampaignImage } from "./CampaignImage";
import { ProgressBar } from "./ProgressBar";
import { campaignHistory, historicalAmount } from "@/data/gofundme-history";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { campaignCode } from "@/lib/campaign-code";
import { useEffect, useId, useRef, useState } from "react";
import { getAttribution } from "@/lib/attribution";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  donationPresetsFor,
  minDonationFor,
} from "@/services/checkout";
import { createCheckoutStarter } from "@/lib/start-checkout";

import { campaignCopy, campaignHasSourceOnlyCopy, categoryLabel, type CampaignLang } from "@/i18n/campaign-copy";
import {
  Heart,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";

export function DonationSheet({
  open,
  onOpenChange,
  campaignId,
  campaignTitle,
  campaignThumb,
  campaignCategory,
  initialAmount = 50,
  lang,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  campaignId: string;
  campaignTitle: string;
  campaignThumb: string;
  campaignCategory?: string;
  initialAmount?: number;
  lang?: CampaignLang;
}) {
  const T = campaignCopy(lang, campaignId);
  const sourceOnlyCopy = campaignHasSourceOnlyCopy(campaignId);
  const isMobile = useIsMobile();
  const detailsId = useId();
  const history = campaignHistory(campaignId);
  const spanish = lang === "es";

  const [amount, setAmount] = useState<number>(initialAmount);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAmount(initialAmount);
      setError(null);
    }
  }, [open, initialAmount]);



  const finalAmount = amount;

  const presets = donationPresetsFor(campaignId);
  const canContinue = finalAmount >= minDonationFor(campaignId) && !submitting;



  // Synchronous double-click guard lives in the starter (one Session, one IC).
  // InitiateCheckout fires only after the Session is created, before redirect.
  const starter = useRef<ReturnType<typeof createCheckoutStarter> | null>(null);
  if (!starter.current) {
    starter.current = createCheckoutStarter({
      // Allow the sheet to close before leaving the page.
      beforeRedirect: () => new Promise((r) => setTimeout(r, 200)),
      redirect: (url) => window.location.assign(url),
    });
  }

  // Back button from the checkout page can restore this page from the bfcache with
  // submitting=true, which would leave Donate disabled. Reset on restore.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        starter.current?.reset();
        setSubmitting(false);
      }
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function handleContinue() {
    if (!canContinue || !starter.current) return;
    setSubmitting(true);
    setError(null);
    const r = await starter.current.start({
      campaignId,
      amount: finalAmount,
      attribution: getAttribution(),
      customData: {
        value: finalAmount,
        currency: "USD",
        content_type: "product",
        content_ids: [campaignCode(campaignId)],
        num_items: 1,
      },
      // Fresh closure per click: closes with the current props.
      onSuccess: () => onOpenChange(false),
    });
    if (r.ok) return;
    if ("busy" in r) return;
    setError(r.error || T.errAmount);
    setSubmitting(false);
  }

  const side = isMobile ? "bottom" : "right";

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (submitting) return;
        onOpenChange(v);
      }}
    >
      <SheetContent
        side={side}
        className={
          side === "bottom"
            ? "flex h-[100dvh] w-full flex-col gap-0 p-0 sm:max-w-full"
            : "flex h-full w-full flex-col gap-0 p-0 sm:max-w-[480px]"
        }
      >
        {/* Fixed header */}
        <SheetHeader className="shrink-0 space-y-0 border-b bg-card p-0 text-left">
          <div className="relative overflow-hidden">
            <CampaignImage
              src={campaignThumb}
              alt=""
              className="h-56 w-full object-cover sm:h-64"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/70 to-navy/10" />
            <div className="absolute inset-x-0 bottom-0 p-5 pr-14">
              {campaignCategory && (
                <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-primary-foreground backdrop-blur">
                  {campaignId === "4tjb7-ayudemos-a-adrian" ? categoryLabel(campaignCategory, lang) : campaignCategory}
                </span>
              )}
              <SheetTitle className="mt-2 font-serif text-xl font-bold leading-snug text-primary-foreground">
                {campaignTitle}
              </SheetTitle>
              <SheetDescription className="mt-1 text-sm text-primary-foreground/80">
                {T.everyDollar}
              </SheetDescription>
            </div>
          </div>
          {history && (
            <div className="flex items-center gap-2 px-4 py-3">
              <ProgressBar value={history.raised} max={history.goal} className="min-w-0 flex-1" />
              <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                {historicalAmount(history.raised, history.currency, lang)} {T.of}{" "}
                {historicalAmount(history.goal, history.currency, lang)}
              </span>
            </div>
          )}
        </SheetHeader>



        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">

          {/* Amount */}
          <section>
            <h3 className="font-serif text-lg font-bold text-navy">{T.yourDonation}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {T.chooseAmount}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {presets.map((v) => {
                const selected = amount === v;
                return (
                  <Button
                    variant="outline"
                    key={v}
                    type="button"
                    onClick={() => setAmount(v)}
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

          </section>


          <CampaignPurpose id={campaignId} lang={lang} />

          <fieldset className="mt-8 min-w-0">
            <legend className="font-serif text-lg font-bold text-navy">{T.yourDetails}</legend>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <Label htmlFor={`${detailsId}-first`}>{spanish ? "Nombre" : "First name"}</Label>
                <Input
                  id={`${detailsId}-first`}
                  autoComplete="off"
                  placeholder={spanish ? "Opcional" : "Optional"}
                  className="mt-1"
                />
              </div>
              <div className="min-w-0">
                <Label htmlFor={`${detailsId}-last`}>{spanish ? "Apellido" : "Last name"}</Label>
                <Input
                  id={`${detailsId}-last`}
                  autoComplete="off"
                  placeholder={spanish ? "Opcional" : "Optional"}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor={`${detailsId}-message`}>{T.messageLabel}</Label>
              <Textarea
                id={`${detailsId}-message`}
                autoComplete="off"
                placeholder={T.messagePlaceholder}
                rows={3}
                className="mt-1"
              />
            </div>
          </fieldset>

          <section className="mt-6 flex items-start gap-4 rounded-3xl border bg-card p-5 shadow-soft sm:gap-5 sm:p-6">
            <ShieldCheck className="mt-0.5 h-10 w-10 shrink-0 text-teal" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="font-serif text-lg font-bold leading-snug text-navy">
                {T.guaranteeTitle}
              </h3>
              <p data-no-translate lang="en" className="mt-2 text-sm leading-relaxed text-muted-foreground">{T.guaranteeBody}</p>
            </div>
          </section>

          {error && (
            <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        {/* Sticky footer */}
        <div
          className="shrink-0 border-t bg-card px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3"
        >
          <Button
            size="lg"
            className="w-full"
            disabled={!canContinue}
            onClick={handleContinue}
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {T.redirecting}
              </>
            ) : (
              <>
                <Lock className="mr-2 h-4 w-4" />
                {sourceOnlyCopy ? T.donateAmount(finalAmount || 0) : `${T.continueCheckout} $${finalAmount || 0}`}
              </>
            )}
          </Button>
          <div className="mt-2.5 flex flex-col items-center gap-1 text-center">
            <p data-no-translate lang="en" className="inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              {T.secureLine}
            </p>
            <p data-no-translate lang="en" className="text-xs leading-relaxed text-muted-foreground">{T.secureDetails}</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function DonationSheetIcon() {
  return <Heart />;
}
