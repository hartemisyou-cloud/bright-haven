import { Crown } from "lucide-react";

export function MostDonatedBadge({ label }: { label: string }) {
  return (
    <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap">
      <span data-no-translate className="animate-most-donated inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-coral to-gold px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-normal text-primary-foreground shadow-most-donated ring-2 ring-primary-foreground/50">
        <Crown className="h-2.5 w-2.5 fill-current" />
        {label}
      </span>
    </span>
  );
}
