import { cn } from "@/lib/utils";

/** Open book with a rising sun: two folded pages, the sun and three rays in the accent. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={cn("size-8", className)}>
      <path d="M22.5 5h3v7h-3zM9.2 11.3l2.1-2.1 4.9 4.9-2.1 2.1zM36.7 9.2l2.1 2.1-4.9 4.9-2.1-2.1z" className="fill-brand" />
      <circle cx="24" cy="27" r="9.5" className="fill-brand" />
      <path d="M4 25l20 5v13L4 38z" className="fill-primary" />
      <path d="M44 25l-20 5v13l20-5z" className="fill-ink-soft" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark className="size-8 shrink-0" />
      <span className="font-display text-[1.35rem] leading-none font-semibold tracking-tight">
        Bright <span className="font-normal italic">Haven</span>
      </span>
    </span>
  );
}
