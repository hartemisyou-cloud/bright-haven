import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CampaignCard } from "@/components/site/CampaignCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categoryOptions } from "@/data/mockData";
import { publicCampaigns as campaigns } from "@/data/public-campaigns";
import { Search } from "lucide-react";

const searchSchema = z.object({
  category: z.string().optional(),
});

export const Route = createFileRoute("/campaigns/")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Campaigns — Bright Haven Foundation" },
      { name: "description", content: "Explore Bright Haven Foundation campaign stories and contact us with questions before contributing." },
      { property: "og:title", content: "Campaigns — Bright Haven Foundation" },
      { property: "og:description", content: "Real families in crisis right now. Pick one. Save one." },
      { name: "twitter:title", content: "Campaigns — Bright Haven Foundation" },
      { name: "twitter:description", content: "Real families in crisis right now. Pick one. Save one." },
    ],
  }),
  component: CampaignsPage,
});

type Sort = "featured" | "title-asc" | "title-desc";

function CampaignsPage() {
  const { category: initialCategory } = Route.useSearch();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>(
    initialCategory && (categoryOptions as readonly string[]).includes(initialCategory)
      ? initialCategory
      : "All",
  );
  const [sort, setSort] = useState<Sort>("featured");

  // If URL param changes (e.g., navigating from causes with a different cause),
  // apply it — but don't fight the user once they change the filter locally.
  useEffect(() => {
    if (
      initialCategory &&
      (categoryOptions as readonly string[]).includes(initialCategory)
    ) {
      setCat(initialCategory);
    }
  }, [initialCategory]);

  const results = useMemo(() => {
    let list = campaigns.filter((c) => {
      if (cat !== "All" && c.category !== cat) return false;
      if (q) {
        const s = q.toLowerCase();
        if (!c.title.toLowerCase().includes(s) && !c.excerpt.toLowerCase().includes(s)) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      return sort === "title-asc" ? a.title.localeCompare(b.title) : sort === "title-desc" ? b.title.localeCompare(a.title) : 0;
    });
    return list;
  }, [q, cat, sort]);

  const reset = () => {
    setQ("");
    setCat("All");
    setSort("featured");
  };

  return (
    <SiteLayout>
      <section className="bg-warm py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Real emergencies · Real people · Right now"
            title="Pick a life to change today"
            subtitle="Read the stories below and choose a campaign to support."
          />

        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border bg-card p-4 shadow-soft">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search campaigns..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger className="md:w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Display order</SelectItem>
                <SelectItem value="title-asc">Title A–Z</SelectItem>
                <SelectItem value="title-desc">Title Z–A</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {["All", ...categoryOptions].map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  cat === c
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-navy hover:border-primary/50"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-navy">{results.length}</span> of {campaigns.length} campaigns
          </p>
          {(q || cat !== "All") && (
            <Button variant="ghost" size="sm" onClick={reset}>Reset filters</Button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed p-14 text-center">
            <h3 className="text-lg font-semibold text-navy">No matches — but people still need you.</h3>
            <p className="mt-2 text-sm text-muted-foreground">Broaden your search or reset the filters. Somebody's story is waiting.</p>
            <Button className="mt-6" onClick={reset}>Show me every campaign</Button>
          </div>

        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((c) => <CampaignCard key={c.id} c={c} />)}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}