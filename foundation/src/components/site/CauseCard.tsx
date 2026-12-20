import { Link } from "@tanstack/react-router";
import type { Cause } from "@/data/mockData";
import { CategoryPill } from "./CategoryPill";

export function CauseCard({ c }: { c: Cause }) {
  return (
    <article className="card-lift flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft">
      <div className="aspect-[16/9] overflow-hidden">
        <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <CategoryPill label={c.category} className="self-start" />
        <h3 className="text-lg font-semibold text-navy">{c.name}</h3>
        <p className="text-sm text-muted-foreground">{c.description}</p>
        <Link
          to="/campaigns"
          search={{ category: c.category }}
          className="mt-auto text-sm font-semibold text-highlight hover:underline"
        >
          View campaigns →
        </Link>
      </div>
    </article>
  );
}
