import { Link } from "@tanstack/react-router";

import { Wordmark } from "@/components/brand/Logo";
import type { Subject } from "@/lib/catalog";
import { countryName, type MerchantSettings } from "@/lib/site";

const POLICY_LINKS = [
  { slug: "terms-of-service", label: "Terms of Service" },
  { slug: "terms-of-sale", label: "Terms of Sale" },
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "refunds", label: "Refund & Cancellation" },
  { slug: "digital-delivery", label: "Digital Delivery" },
  { slug: "payment-security", label: "Payment & Security" },
  { slug: "copyright-licensing", label: "Copyright & Licensing" },
];

const link = "text-sm text-foreground/80 underline-offset-4 hover:text-foreground hover:underline";

export function Footer({ settings, subjects }: { settings: MerchantSettings; subjects: Subject[] }) {
  const address = [settings.registeredAddress.replace(/\s*\n+\s*/g, ", "), settings.businessCountry ? countryName(settings.businessCountry) : ""]
    .filter(Boolean)
    .join(", ");
  return (
    <footer className="mt-24 border-t bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Puzzle workbooks and writing workshops, published as PDF and EPUB. One licence per title,
            delivered digitally after payment is confirmed.
          </p>
          <p className="mt-4 kicker text-brand-ink">Preview · Sales not yet open</p>
        </div>
        <nav aria-label="Subjects" className="flex flex-col gap-2">
          <h2 className="kicker mb-1 text-muted-foreground">Subjects</h2>
          {subjects.filter((s) => s.visible !== false).map((s) => (
            <Link key={s.key} to="/books" search={{ subject: [s.key] }} className={link}>
              {s.label}
            </Link>
          ))}
          <Link to="/collections" className={link}>
            Collections
          </Link>
        </nav>
        <nav aria-label="Account" className="flex flex-col gap-2">
          <h2 className="kicker mb-1 text-muted-foreground">Account</h2>
          <Link to="/account" className={link}>
            My Account
          </Link>
          <Link to="/library" className={link}>
            My Library
          </Link>
          <Link to="/cart" className={link}>
            Bag
          </Link>
        </nav>
        <nav aria-label="Help and policies" className="flex flex-col gap-2">
          <h2 className="kicker mb-1 text-muted-foreground">Help &amp; policies</h2>
          <Link to="/contact" className={link}>
            Contact Us
          </Link>
          <Link to="/faq" className={link}>
            FAQ
          </Link>
          <Link to="/about" className={link}>
            About Us
          </Link>
          <Link to="/withdraw" className={link}>
            Withdraw from contract here
          </Link>
          {POLICY_LINKS.map((p) => (
            <Link key={p.slug} to="/policies/$slug" params={{ slug: p.slug }} className={link}>
              {p.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs leading-relaxed break-words text-muted-foreground sm:px-6">
          © Bright Haven. All prices in US dollars.
          {settings.legalName && (
            <span data-testid="footer-company">
              {" "}
              Operated by {settings.legalName}
              {address && `, ${address}`}
              {settings.registrationNumber && `. Registration ${settings.registrationNumber}`}.
            </span>
          )}
          {settings.supportEmail && (
            <>
              {" "}
              <a href={`mailto:${settings.supportEmail}`} className="underline underline-offset-2">
                {settings.supportEmail}
              </a>
            </>
          )}
          {settings.businessPhone && (
            <>
              {" "}
              <a href={`tel:${settings.businessPhone.replace(/[^+0-9]/g, "")}`} data-testid="footer-phone" className="whitespace-nowrap underline underline-offset-2">
                {settings.businessPhone}
              </a>
            </>
          )}
        </p>
      </div>
    </footer>
  );
}
