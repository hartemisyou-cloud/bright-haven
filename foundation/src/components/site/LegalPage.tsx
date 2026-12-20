import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Link } from "@tanstack/react-router";
import { ArrowUp, ChevronDown, Clock } from "lucide-react";


export interface LegalSection {
  id: string;
  title: string;
  body: string[];
}

function estimateReadingTime(sections: LegalSection[]) {
  const words = sections.reduce((n, s) => n + s.body.join(" ").split(/\s+/).length, 0);
  return Math.max(1, Math.round(words / 200));
}

const CROSS_LINKS = [
  { to: "/privacy" as const, label: "Privacy Policy" },
  { to: "/terms" as const, label: "Terms of Use" },
  { to: "/refund-policy" as const, label: "Refund & Cancellation" },
];

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: LegalSection[];
}) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");
  const [tocOpen, setTocOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const reading = estimateReadingTime(sections);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (!el) return;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(s.id);
        },
        { rootMargin: "-30% 0px -60% 0px" },
      );
      io.observe(el);
      observers.push(io);
    });
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll);
    return () => {
      observers.forEach((o) => o.disconnect());
      window.removeEventListener("scroll", onScroll);
    };
  }, [sections]);

  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-teal-soft px-3 py-1 text-xs font-semibold text-navy">
          Legal & Policies
        </div>

        <h1 className="text-4xl font-bold text-navy sm:text-5xl">{title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>Last updated: {updated}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {reading} min read
          </span>
        </div>

        {/* Mobile TOC dropdown */}
        <div className="mt-6 lg:hidden">
          <button
            onClick={() => setTocOpen((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm font-semibold text-navy shadow-soft"
          >
            <span>Contents</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${tocOpen ? "rotate-180" : ""}`} />
          </button>
          {tocOpen && (
            <ol className="mt-2 space-y-1 rounded-xl border bg-card p-3 text-sm shadow-soft">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={() => setTocOpen(false)}
                    className={`block rounded-md px-2 py-1.5 ${
                      activeId === s.id ? "bg-primary-soft text-navy font-semibold" : "text-navy hover:text-highlight"
                    }`}
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-4">
          <aside className="hidden lg:sticky lg:top-24 lg:col-span-1 lg:block lg:self-start">
            <div className="rounded-2xl border bg-card p-5 shadow-soft">
              <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-highlight">Contents</div>
              <ol className="space-y-1 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className={`block rounded-md px-2 py-1.5 transition-colors ${
                        activeId === s.id
                          ? "bg-primary-soft font-semibold text-navy"
                          : "text-navy/80 hover:text-highlight"
                      }`}
                    >
                      {i + 1}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>
              <div className="mt-6 border-t pt-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-highlight">Also see</div>
                <ul className="space-y-1 text-sm">
                  {CROSS_LINKS.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="text-navy/80 hover:text-highlight">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-3">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="mb-12 scroll-mt-24">
                <h2 className="text-2xl font-bold text-navy">
                  {i + 1}. {s.title}
                </h2>
                <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground">
                  {s.body.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}

            <div className="mt-12 rounded-2xl border bg-card p-6 shadow-soft">
              <div className="text-sm font-semibold text-navy">Related policies</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {CROSS_LINKS.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="rounded-full border px-3 py-1.5 text-sm text-navy hover:border-primary hover:text-highlight"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full bg-navy text-white shadow-lift transition-transform hover:scale-105"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </SiteLayout>
  );
}
