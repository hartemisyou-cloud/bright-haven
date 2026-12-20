import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Instagram, ShieldCheck, Lock, LineChart, Mail, ArrowRight } from "lucide-react";
import { brand } from "@/config/brand";
import { BrandLogo } from "./BrandLogo";
import { BrandWatermark } from "./BrandWatermark";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLanguage } from "@/i18n/LanguageProvider";
import { footerPaymentCopy } from "@/i18n/footer-copy";


const platform = [
  { to: "/campaigns", label: "Explore Campaigns" },
  { to: "/start/yourself", label: "Start a Campaign" },
  { to: "/causes", label: "Partner Causes" },
  { to: "/most-loved", label: "Most Loved" },
] as const;

const company = [
  { to: "/about", label: "About Us" },
  { to: "/blog", label: "Blog" },
  { to: "/events", label: "Events" },
  { to: "/contact", label: "Contact Us" },
] as const;

const support = [
  { to: "/help-center", label: "Help Center" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Use" },
  { to: "/refund-policy", label: "Refund & Cancellation" },
] as const;

const trust = [
  { icon: ShieldCheck, label: "Read campaign stories" },
  { icon: Lock, label: "Secure checkout" },
  { icon: LineChart, label: "Contact us with questions" },
] as const;


export function Footer() {
  const { lang } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="relative overflow-hidden bg-navy text-white/90">
      {/* Sunrise gradient top border */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[var(--primary)] via-[var(--primary)]/60 to-[var(--teal)]" />

      {/* Brand heart watermark */}
      <BrandWatermark
        tone="dark"
        size={520}
        className="absolute -right-24 -bottom-32 opacity-70"
      />


      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Top band: mission + trust */}
        <div className="flex flex-col gap-8 border-b border-white/10 pb-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md">
            <BrandLogo variant="reverse" />
            <p className="mt-4 text-sm text-white/70" data-no-translate>{footerPaymentCopy(lang)}</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {trust.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2 font-medium text-white">
                <Icon className="h-4 w-4 text-teal" />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Middle band: link columns */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 md:grid-cols-4">
          <FooterCol title="Platform" items={platform} />
          <FooterCol title="Company" items={company} />
          <FooterCol title="Support" items={support} />
          <div>
            <h3 className="font-serif text-sm font-semibold text-white">Don't look away</h3>
            <p className="mt-3 text-sm text-white/60">
              Get the stories that need you most — straight to your inbox.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
              className="mt-4 flex overflow-hidden rounded-full border border-white/15 bg-white/[0.06] focus-within:border-primary/60"
            >
              <div className="flex flex-1 items-center gap-2 pl-3">
                <Mail className="h-4 w-4 text-white/50" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full bg-transparent py-2 text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                aria-label="Subscribe"
              >
                {subscribed ? "✓" : <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-xs text-teal">This form has not subscribed you. Please contact us by email.</p>
            )}
            <div className="mt-5">
              <a
                href={brand.social.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Language */}
        <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
          <span className="text-xs uppercase tracking-widest text-white/50">Language</span>
          <LanguageSwitcher variant="dark" />
        </div>

        {/* Bottom band */}
        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link to="/privacy" className="hover:text-highlight">Privacy</Link>
            <Link to="/terms" className="hover:text-highlight">Terms</Link>
            <Link to="/refund-policy" className="hover:text-highlight">Refunds</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}

function FooterCol({
  title,
  items,
}: {
  title: string;
  items: ReadonlyArray<{ to: string; label: string }>;
}) {
  return (
    <div>
      <h3 className="font-serif text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-2">
        {items.map((i) => (
          <li key={i.to}>
            <Link
              to={i.to}
              className="text-sm text-white/70 transition-colors hover:text-white hover:underline"
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
