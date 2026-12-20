import type { ReactNode } from "react";

import type { ActionResult } from "@/lib/admin.server";
import { cn } from "@/lib/utils";

export function AdminPage({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div>
      <h1 className="text-3xl font-medium sm:text-4xl">{title}</h1>
      {intro && <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{intro}</p>}
      <div className="mt-6 space-y-10">{children}</div>
    </div>
  );
}

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-2">
        <h2 className="text-xl font-medium">{title}</h2>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Notice({ result, error }: { result: ActionResult | undefined; error?: boolean }) {
  if (error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        The request failed. Nothing was changed.
      </p>
    );
  }
  if (!result) return null;
  return result.ok ? (
    <p role="status" className="text-sm text-ink-soft">
      {result.message}
    </p>
  ) : (
    <p role="alert" className="text-sm text-destructive">
      {result.error}
    </p>
  );
}

export function Loading({ state }: { state: { isPending: boolean; isError: boolean } }) {
  if (state.isPending) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (state.isError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        This could not be loaded. You may not have access, or the server is unavailable.
      </p>
    );
  }
  return null;
}

export function TableWrap({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm [&_td]:border-b [&_td]:px-2 [&_td]:py-2 [&_td]:align-top [&_th]:border-b [&_th]:px-2 [&_th]:py-2 [&_th]:font-semibold [&_th]:whitespace-nowrap">
        {children}
      </table>
    </div>
  );
}

export function Pill({ tone, children }: { tone: "good" | "bad" | "wait" | "plain"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone === "good" && "bg-primary text-primary-foreground",
        tone === "bad" && "bg-destructive text-destructive-foreground",
        tone === "wait" && "bg-brand text-brand-foreground",
        tone === "plain" && "bg-secondary text-secondary-foreground",
      )}
    >
      {children}
    </span>
  );
}

export const input = "h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm";
export const area = "w-full rounded-md border border-input bg-transparent p-2 text-sm";
export const when = (iso: string | null | undefined) => (iso ? `${new Date(iso).toISOString().replace("T", " ").slice(0, 16)} UTC` : "—");
