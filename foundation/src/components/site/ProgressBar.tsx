import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  max,
  className,
  showLabel,
}: {
  value: number;
  max: number;
  className?: string;
  showLabel?: boolean;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={cn("w-full", className)}>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-success transition-[width] duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-xs font-medium text-muted-foreground">
          {pct}% funded
        </div>
      )}
    </div>
  );
}
