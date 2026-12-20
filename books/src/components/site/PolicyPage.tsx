import type { ReactNode } from "react";

import { fillTokens, type MerchantSettings, type Policy } from "@/lib/site";
import { Markdown } from "./Markdown";

export function policyHead(policy: Policy | null | undefined, origin: string | null, path: string) {
  if (!policy) return { meta: [{ title: "Page not found — Bright Haven" }, { name: "robots", content: "noindex" }] };
  const title = `${policy.title} — Bright Haven`;
  return {
    meta: [
      { title },
      { name: "description", content: policy.summary },
      { property: "og:title", content: title },
      { property: "og:description", content: policy.summary },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
    ...(origin ? { links: [{ rel: "canonical", href: `${origin}${path}` }] } : {}),
  };
}

export function PolicyPage({
  policy,
  settings,
  kicker = "Policies",
  children,
}: {
  policy: Policy;
  settings: MerchantSettings;
  kicker?: string;
  children?: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">{kicker}</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">{policy.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Version {policy.version} · Last updated{" "}
        <time dateTime={policy.updatedAt}>
          {new Date(policy.updatedAt).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
        </time>
      </p>
      <div className="mt-6 border-t pt-2">
        <Markdown text={fillTokens(policy.body, settings)} />
      </div>
      {children}
    </article>
  );
}
