import { Link } from "@tanstack/react-router";
import type { BlogPost } from "@/data/mockData";
import { CategoryPill } from "./CategoryPill";

export function BlogCard({ p }: { p: BlogPost }) {
  return (
    <article className="card-lift flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft">
      <Link to="/blog/$slug" params={{ slug: p.slug }} className="block aspect-[16/9] overflow-hidden">
        <img src={p.image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CategoryPill label={p.category} />
          <span>{p.readTime} read</span>
          <span>·</span>
          <span>{new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
        </div>
        <Link to="/blog/$slug" params={{ slug: p.slug }} className="text-lg font-semibold leading-snug text-navy hover:text-highlight">
          {p.title}
        </Link>
        <p className="line-clamp-3 text-sm text-muted-foreground">{p.excerpt}</p>
      </div>
    </article>
  );
}
