import { cn } from "@/lib/utils";
import type { CampaignCategory } from "@/data/mockData";

const styles: Record<string, string> = {
  Health: "bg-primary-soft text-highlight",
  "Children & Family": "bg-sand text-navy",
  "Animals & Pets": "bg-teal-soft text-teal",
  "Disaster Relief": "bg-primary-soft text-highlight",
  Education: "bg-teal-soft text-teal",
  Community: "bg-violet-100 text-violet-700",
  Environment: "bg-lime-100 text-lime-800",
  Housing: "bg-sand text-navy",
  Emergency: "bg-primary-soft text-highlight",
  Stories: "bg-sand text-navy",
  "Fundraising Tips": "bg-teal-soft text-teal",
  Fundraiser: "bg-teal-soft text-teal",
  Fair: "bg-sand text-navy",
  Summit: "bg-teal-soft text-teal",
  Gala: "bg-violet-100 text-violet-700",
};

export function CategoryPill({
  label,
  display,
  className,
}: {
  label: string;
  display?: string;
  className?: string;
}) {
  const s = styles[label] ?? "bg-muted text-muted-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        s,
        className,
      )}
    >
      {display ?? label}
    </span>
  );
}
