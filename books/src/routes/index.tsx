import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import heroArt from "@/assets/hero-still-life.webp";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";
import { ACTIVITIES_PER_WORKBOOK, formatPrice, PRICE_POINTS } from "@/lib/catalog";
import { catalogQueryOptions } from "@/lib/catalog.queries";

const DESCRIPTION =
  "Puzzle workbooks and writing workshops in five subjects, each with 120 activities. PDF + EPUB, one licence per title.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: ({ loaderData }) => ({
    meta: [
      { title: "Bright Haven — Books you can solve" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Bright Haven — Books you can solve" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    ...(loaderData
      ? {
          links: [{ rel: "canonical", href: `${loaderData.origin}/` }],
          scripts: [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Bright Haven",
                url: `${loaderData.origin}/`,
              }),
            },
          ],
        }
      : {}),
  }),
  component: Home,
});

// Editorial choices for the home page, by SKU.
const START_HERE = ["RF-001", "RF-007", "RF-013", "RF-019", "RF-025"];
const FEATURED = ["RF-006", "RF-009", "RF-017", "RF-021", "RF-027", "RF-030"];

function Home() {
  const { products } = Route.useLoaderData();
  const { subjects } = getRouteApi("__root__").useLoaderData();
  const pick = (skus: string[]) =>
    skus.flatMap((sku) => products.find((p) => p.sku === sku) ?? []);
  const books = products.filter((p) => p.kind === "book");
  const kits = products.filter((p) => p.kind === "kit");
  const startHere = pick(START_HERE);
  const featured = pick(FEATURED);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-paper-deep">
        <img
          src={heroArt}
          alt=""
          width={1536}
          height={1024}
          fetchPriority="high"
          className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover object-[78%_50%] opacity-35 sm:opacity-100 md:w-[62%] md:object-[60%_55%]"
        />
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 md:py-12">
          <div className="max-w-md">
            <p className="kicker text-brand-ink">Puzzle workbooks &amp; writing workshops</p>
            <h1 className="mt-3 text-5xl leading-[0.95] font-medium sm:text-6xl">
              Books you can <em className="font-normal text-brand-ink">solve.</em>
            </h1>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-foreground/80">
              {books.length} workbooks in five subjects, {ACTIVITIES_PER_WORKBOOK} activities in each.
              Open one with a pencil in hand.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button asChild size="lg" className="shadow-none">
                <Link to="/books">
                  Browse books <ArrowRight />
                </Link>
              </Button>
              <Link to="/collections" className="text-sm underline decoration-brand decoration-2 underline-offset-4">
                See the collections
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="start-here" className="mx-auto max-w-7xl px-4 pt-7 sm:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="start-here" className="text-2xl font-medium">
            Start here <span className="text-muted-foreground">— one from each subject, {formatPrice(2000)}</span>
          </h2>
          <Link to="/books" search={{ price: [20] }} className="hidden shrink-0 text-sm underline underline-offset-4 sm:inline">
            All {formatPrice(2000)} titles
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {startHere.map((p) => (
            <ProductCard key={p.sku} product={p} all={products} priority compact />
          ))}
        </div>
      </section>

      <section aria-label="How it works" className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <dl className="grid gap-x-8 gap-y-5 border-y py-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Digital delivery", "Files arrive in My Library after payment is confirmed."],
            ["PDF + EPUB", "Both formats are included with every title."],
            ["One licence", "A single licence per title. No editions to choose between."],
            ["Preview", "Sales are not yet open. Save titles to your bag in the meantime."],
          ].map(([term, text]) => (
            <div key={term}>
              <dt className="font-display text-lg font-medium">{term}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-label="Ways in" className="mx-auto mt-14 grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-3">
        <Link to="/books" search={{ subject: ["mystery"] }} data-tone="mystery" className="group flex min-h-36 flex-col justify-between bg-(--c-bg) p-6 text-(color:--c-fg)">
          <span className="kicker opacity-80">Subject</span>
          <span className="font-display text-2xl leading-tight">
            Six books of mystery &amp; deduction <ArrowRight className="inline size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </Link>
        <Link to="/collections" data-tone="fiction" className="group flex min-h-36 flex-col justify-between bg-(--c-bg) p-6 text-(color:--c-fg)">
          <span className="kicker opacity-80">Collections</span>
          <span className="font-display text-2xl leading-tight">
            Five kits, three or four books each <ArrowRight className="inline size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </Link>
        <Link to="/books" search={{ subject: ["fiction"] }} data-tone="business" className="group flex min-h-36 flex-col justify-between bg-(--c-bg) p-6 text-(color:--c-fg)">
          <span className="kicker opacity-80">Subject</span>
          <span className="font-display text-2xl leading-tight">
            Six workbooks in fiction &amp; writing <ArrowRight className="inline size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </Link>
      </section>

      <section aria-labelledby="featured" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <p className="kicker text-brand-ink">Featured picks</p>
        <h2 id="featured" className="mt-2 text-3xl font-medium">
          From the editor&rsquo;s desk
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {featured.map((p) => (
            <ProductCard key={p.sku} product={p} all={products} />
          ))}
        </div>
      </section>

      {subjects.filter((s) => s.visible !== false).map((s) => {
        const shelf = books.filter((b) => b.category === s.label);
        if (shelf.length === 0) return null;
        return (
          <section key={s.key} aria-labelledby={`shelf-${s.key}`} className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b pb-3">
              <div>
                <h2 id={`shelf-${s.key}`} className="text-3xl font-medium">
                  {s.label}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{s.line}</p>
              </div>
              <Link to="/books" search={{ subject: [s.key] }} className="text-sm underline decoration-brand decoration-2 underline-offset-4">
                View all {shelf.length}<span className="sr-only"> in {s.label}</span>
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
              {shelf.map((p) => (
                <ProductCard key={p.sku} product={p} all={products} compact />
              ))}
            </div>
          </section>
        );
      })}

      <section aria-labelledby="collections" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker text-brand-ink">Collections</p>
            <h2 id="collections" className="mt-2 text-3xl font-medium">
              Kits, gathered by hand
            </h2>
          </div>
          <Link to="/collections" className="text-sm underline decoration-brand decoration-2 underline-offset-4">
            All collections
          </Link>
        </div>
        <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {kits.map((p) => (
            <ProductCard key={p.sku} product={p} all={products} />
          ))}
        </div>
      </section>

      <section aria-labelledby="by-price" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 id="by-price" className="text-3xl font-medium">
          Browse by price
        </h2>
        <ul className="mt-5 grid grid-cols-2 border-t border-l sm:grid-cols-4 lg:grid-cols-7">
          {PRICE_POINTS.map((cents) => {
            const count = products.filter((p) => p.priceCents === cents).length;
            return (
              <li key={cents} className="border-r border-b">
                <Link to="/books" search={{ price: [cents / 100] }} className="group block px-4 py-5 hover:bg-secondary">
                  <span className="block font-display text-3xl tabular-nums group-hover:text-brand-ink">
                    {formatPrice(cents)}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {count} {count === 1 ? "title" : "titles"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
