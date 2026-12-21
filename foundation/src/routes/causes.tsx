import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CauseCard } from "@/components/site/CauseCard";
import { Button } from "@/components/ui/button";
import { causes } from "@/data/mockData";

const CAT = ["All", "Health", "Children & Family", "Education", "Animals & Pets", "Disaster Relief", "Community", "Environment"] as const;

export const Route = createFileRoute("/causes")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Partner Causes — Bright Haven Foundation" },
      { name: "description", content: "Explore causes and contact Bright Haven Foundation about partnerships." },
      { property: "og:title", content: "Partner Causes — Bright Haven Foundation" },
      { property: "og:description", content: "Meet the organizations behind the campaigns you support." },
    ],
  }),
  component: CausesPage,
});

function CausesPage() {
  const [cat, setCat] = useState<(typeof CAT)[number]>("All");
  const filtered = useMemo(
    () => [] as typeof causes,
    [cat],
  );
  return (
    <SiteLayout>
      <section className="bg-warm py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our partners"
            title="Causes seeking support"
            subtitle="Explore causes and contact us about your organization."
          />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CAT.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-navy hover:border-primary/50"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{filtered.length} partner causes</p>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => <CauseCard key={c.id} c={c} />)}
        </div>

        <div className="mt-16 rounded-3xl bg-sunrise p-10 text-center text-white shadow-lift">
          <h2 className="text-3xl font-bold text-white">Is your organization making a difference?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">Contact Bright Haven Foundation about sharing your organization’s cause.</p>
          <Button asChild size="lg" variant="secondary" className="mt-6">
            <Link to="/contact">Partner with us</Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
