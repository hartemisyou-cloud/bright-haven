import type { EventItem } from "@/data/mockData";
import { CategoryPill } from "./CategoryPill";
import { MapPin, Clock } from "lucide-react";

function formatDate(iso: string) {
  const d = new Date(iso);
  return {
    month: d.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    day: d.getDate().toString(),
    full: d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
  };
}

export function EventCard({ e, featured = false }: { e: EventItem; featured?: boolean }) {
  const d = formatDate(e.date);
  return (
    <article
      className={`card-lift overflow-hidden rounded-2xl border bg-card shadow-soft ${featured ? "md:grid md:grid-cols-2" : ""}`}
    >
      <div className={`relative overflow-hidden ${featured ? "aspect-[16/10] md:aspect-auto" : "aspect-[16/10]"}`}>
        <img src={e.image} alt={e.title} loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute left-4 top-4 flex flex-col items-center rounded-xl bg-white/95 px-3 py-2 text-center shadow-soft backdrop-blur">
          <span className="text-[10px] font-bold tracking-widest text-highlight">{d.month}</span>
          <span className="text-xl font-bold leading-none text-navy">{d.day}</span>
        </div>
      </div>
      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <CategoryPill label={e.type} />
          {e.causeTag && <CategoryPill label={e.causeTag} />}
        </div>
        <h3 className={`font-semibold text-navy ${featured ? "text-2xl" : "text-lg"}`}>{e.title}</h3>
        <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4" /> {d.full} · {e.timeRange}
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4" /> {e.venue}, {e.city}
          </span>
        </div>
        {e.recap && <p className="mt-1 text-sm text-muted-foreground">{e.recap}</p>}
      </div>
    </article>
  );
}
