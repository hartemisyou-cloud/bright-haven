import { ShieldCheck, Lock, LineChart } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { icon: ShieldCheck, label: "Read each campaign story" },
  { icon: Lock, label: "Secure checkout" },
  { icon: LineChart, label: "Contact us with questions" },
] as const;


export function TrustStrip({
  variant = "surface",
  className,
}: {
  variant?: "surface" | "inline";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border px-5 py-3 text-sm",
        variant === "surface"
          ? "border-border bg-card shadow-soft"
          : "border-transparent bg-teal-soft",
        className,
      )}
    >
      {items.map(({ icon: Icon, label }) => (
        <span key={label} className="inline-flex items-center gap-2 font-medium text-navy">
          <Icon className="h-4 w-4 text-teal" />
          {label}
        </span>
      ))}
    </div>
  );
}
