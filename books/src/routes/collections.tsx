import { createFileRoute, Link } from "@tanstack/react-router";

import { AddToBagButton, SaleStatus } from "@/components/store/AddToBagButton";
import { KitCover } from "@/components/store/Cover";
import { formatPrice, membersOf } from "@/lib/catalog";
import { catalogQueryOptions } from "@/lib/catalog.queries";

const DESCRIPTION =
  "Bright Haven collections: kits of three or four workbooks, each book in PDF and EPUB.";

export const Route = createFileRoute("/collections")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: ({ loaderData }) => ({
    meta: [
      { title: "Collections — Bright Haven" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Collections — Bright Haven" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    ...(loaderData ? { links: [{ rel: "canonical", href: `${loaderData.origin}/collections` }] } : {}),
  }),
  component: Collections,
});

function Collections() {
  const { products } = Route.useLoaderData();
  const kits = products.filter((p) => p.kind === "kit");
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <p className="kicker text-brand-ink">Collections</p>
        <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Kits, gathered by hand</h1>
        <p className="mt-4 text-lg leading-relaxed text-foreground/80">
          Each kit brings together three or four workbooks from the catalogue. Every book in a kit
          comes complete, in PDF and EPUB.
        </p>
      </header>
      <div className="mt-10 divide-y border-y">
        {kits.map((kit, i) => {
          const members = membersOf(kit, products);
          return (
            <article key={kit.sku} className="grid items-center gap-8 py-10 md:grid-cols-2">
              <Link
                to="/books/$slug"
                params={{ slug: kit.slug }}
                aria-label={`${kit.title}, details`}
                className={i % 2 === 1 ? "md:order-2" : ""}
              >
                <KitCover kit={kit} all={products} />
              </Link>
              <div>
                <div className="flex items-center gap-3">
                  <span className="kicker text-muted-foreground">
                    {kit.sku} · {members.length} books
                  </span>
                  <SaleStatus product={kit} />
                </div>
                <h2 className="mt-2 text-3xl font-medium">
                  <Link to="/books/$slug" params={{ slug: kit.slug }} className="hover:text-brand-ink">
                    {kit.title}
                  </Link>
                </h2>
                <ul className="mt-4 space-y-1.5">
                  {members.map((m) => (
                    <li key={m.sku} className="flex items-baseline justify-between gap-4 border-b border-dashed pb-1.5">
                      <Link to="/books/$slug" params={{ slug: m.slug }} className="font-display text-lg hover:text-brand-ink">
                        {m.title}
                      </Link>
                      <span className="shrink-0 text-sm text-muted-foreground">{m.category}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <span className="font-display text-3xl tabular-nums">{formatPrice(kit.priceCents)}</span>
                  <AddToBagButton product={kit} size="lg" />
                  <Link to="/books/$slug" params={{ slug: kit.slug }} className="text-sm underline underline-offset-4">
                    Details<span className="sr-only">: {kit.title}</span>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
