import { createFileRoute, notFound } from "@tanstack/react-router";

import { PolicyPage, policyHead } from "@/components/site/PolicyPage";

import { catalogQueryOptions } from "@/lib/catalog.queries";
import { policyQueryOptions, siteQueryOptions } from "@/lib/site.queries";

export const Route = createFileRoute("/about")({
  loader: async ({ context }) => {
    const [policy, site, catalog] = await Promise.all([
      context.queryClient.ensureQueryData(policyQueryOptions("about")),
      context.queryClient.ensureQueryData(siteQueryOptions),
      context.queryClient.ensureQueryData(catalogQueryOptions),
    ]);
    if (!policy) throw notFound();
    return { policy, settings: site.settings, origin: catalog.origin };
  },
  head: ({ loaderData }) => policyHead(loaderData?.policy, loaderData?.origin ?? null, "/about"),
  component: Page,
});

function Page() {
  const { policy, settings } = Route.useLoaderData();
  return (
    <PolicyPage policy={policy} settings={settings} kicker="About">
      
    </PolicyPage>
  );
}
