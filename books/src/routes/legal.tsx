import { createFileRoute, Link } from "@tanstack/react-router";

import { catalogQueryOptions } from "@/lib/catalog.queries";
import { policyPath } from "@/lib/site";
import { siteQueryOptions } from "@/lib/site.queries";

const DESCRIPTION = "Every Bright Haven policy: terms, privacy, refunds, delivery, payment, licensing and how to reach us.";

export const Route = createFileRoute("/legal")({
  loader: async ({ context }) => {
    const [site, catalog] = await Promise.all([
      context.queryClient.ensureQueryData(siteQueryOptions),
      context.queryClient.ensureQueryData(catalogQueryOptions),
    ]);
    return { site, origin: catalog.origin };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: "Policies — Bright Haven" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Policies — Bright Haven" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    ...(loaderData ? { links: [{ rel: "canonical", href: `${loaderData.origin}/legal` }] } : {}),
  }),
  component: Legal,
});

function Legal() {
  const { site } = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">Policies</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Terms, policies and help</h1>
      <ul className="mt-8 divide-y border-y">
        {site.policies.map((p) => (
          <li key={p.slug}>
            <a href={policyPath(p.slug)} className="group grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
              <span>
                <span className="font-display text-xl group-hover:text-brand-ink">{p.title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{p.summary}</span>
              </span>
              <span className="text-sm text-muted-foreground">Version {p.version}</span>
            </a>
          </li>
        ))}
        <li>
          <Link to="/withdraw" className="group block py-4">
            <span className="font-display text-xl group-hover:text-brand-ink">Withdraw from contract here</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              The form for withdrawing from a purchase within 14 days.
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
