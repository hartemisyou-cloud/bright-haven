import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { BlogCard } from "@/components/site/BlogCard";
import { blogPosts } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

const CATS = ["All", "Stories", "Fundraising Tips"] as const;
const PER_PAGE = 6;

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Blog — Bright Haven Foundation" },
      { name: "description", content: "Stories from the community and fundraising tips that help you launch stronger campaigns." },
      { property: "og:title", content: "Blog — Bright Haven Foundation" },
      { property: "og:description", content: "Read stories, tips, and updates from the Bright Haven Foundation community." },
    ],
  }),
  component: BlogPage,
});

function BlogPage() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [page, setPage] = useState(1);
  const filtered = useMemo(
    () => (cat === "All" ? blogPosts : blogPosts.filter((p) => p.category === cat)),
    [cat],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <SiteLayout>
      <section className="bg-warm py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="From the community"
            title="Stories, tips, and lessons from the field"
            subtitle="Campaign information and fundraising ideas."
          />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => { setCat(c); setPage(1); }}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-navy hover:border-primary/50"}`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => <BlogCard key={p.id} p={p} />)}
        </div>

        {pages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <Button variant="outline" size="icon" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`h-9 w-9 rounded-md text-sm font-semibold ${page === i + 1 ? "bg-primary text-primary-foreground" : "text-navy hover:bg-muted"}`}
              >
                {i + 1}
              </button>
            ))}
            <Button variant="outline" size="icon" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
