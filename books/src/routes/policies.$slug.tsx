import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { PolicyPage, policyHead } from "@/components/site/PolicyPage";
import { catalogQueryOptions } from "@/lib/catalog.queries";
import { policyQueryOptions, siteQueryOptions } from "@/lib/site.queries";

export const Route = createFileRoute("/policies/$slug")({
  loader: async ({ params, context }) => {
    const [policy, site, catalog] = await Promise.all([
      context.queryClient.ensureQueryData(policyQueryOptions(params.slug)),
      context.queryClient.ensureQueryData(siteQueryOptions),
      context.queryClient.ensureQueryData(catalogQueryOptions),
    ]);
    if (!policy) throw notFound();
    return { policy, settings: site.settings, origin: catalog.origin };
  },
  head: ({ loaderData, params }) =>
    policyHead(loaderData?.policy, loaderData?.origin ?? null, `/policies/${params.slug}`),
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-4xl font-medium">We could not find that page</h1>
      <Link to="/legal" className="mt-6 inline-block underline decoration-brand decoration-2 underline-offset-4">
        All policies
      </Link>
    </div>
  ),
  errorComponent: PolicyError,
  component: PolicyRoute,
});

function PolicyError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-3xl font-medium">This page did not load</h1>
      <button
        type="button"
        className="mt-6 underline decoration-brand decoration-2 underline-offset-4"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
    </div>
  );
}

function PolicyRoute() {
  const { policy, settings } = Route.useLoaderData();
  return (
    <PolicyPage policy={policy} settings={settings}>
      <p className="mt-10 border-t pt-6 text-sm">
        <Link to="/legal" className="underline decoration-brand decoration-2 underline-offset-4">
          All policies
        </Link>
      </p>
    </PolicyPage>
  );
}
