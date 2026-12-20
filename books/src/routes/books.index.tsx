import { createFileRoute, getRouteApi, Link, stripSearchParams } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { z } from "zod";

import { ProductCard } from "@/components/store/ProductCard";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { filterCatalog, formatPrice, PRICE_POINTS, SORTS } from "@/lib/catalog";
import { catalogQueryOptions } from "@/lib/catalog.queries";

const defaults = { q: "", subject: [] as string[], type: "all", price: [] as number[], status: "all", sort: "catalogue" };

const searchSchema = z.object({
  q: z.string().default(defaults.q).catch(defaults.q),
  subject: z.string().array().default(defaults.subject).catch(defaults.subject),
  type: z.string().default(defaults.type).catch(defaults.type),
  /** Prices in whole dollars. */
  price: z.number().array().default(defaults.price).catch(defaults.price),
  status: z.string().default(defaults.status).catch(defaults.status),
  sort: z.string().default(defaults.sort).catch(defaults.sort),
});

const DESCRIPTION =
  "Browse every Bright Haven workbook and kit. Filter by subject, format, price and availability.";

export const Route = createFileRoute("/books/")({
  validateSearch: searchSchema,
  search: { middlewares: [stripSearchParams(defaults)] },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: ({ loaderData }) => ({
    meta: [
      { title: "All books and kits — Bright Haven" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "All books and kits — Bright Haven" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    ...(loaderData ? { links: [{ rel: "canonical", href: `${loaderData.origin}/books` }] } : {}),
  }),
  component: Books,
});

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

const TYPES = [
  { key: "all", label: "Books and kits" },
  { key: "book", label: "Books" },
  { key: "kit", label: "Kits" },
];
const STATUSES = [
  { key: "all", label: "Any" },
  { key: "preview", label: "Preview (sales not yet open)" },
  { key: "open", label: "Available to buy" },
];

function Filters({ idPrefix }: { idPrefix: string }) {
  const { subjects } = getRouteApi("__root__").useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const group = "pb-5";
  const legend = "kicker mb-2 w-full border-b pb-2 text-muted-foreground";
  const row = "flex items-center gap-2 py-1 text-sm";
  const box = "size-4 accent-(--primary)";
  return (
    <form onSubmit={(e) => e.preventDefault()} aria-label="Filters">
      <fieldset className={group}>
        <legend className={legend}>Subject</legend>
        {subjects.map((s) => (
          <label key={s.key} htmlFor={`${idPrefix}-s-${s.key}`} className={row}>
            <input
              id={`${idPrefix}-s-${s.key}`}
              type="checkbox"
              className={box}
              checked={search.subject.includes(s.key)}
              onChange={() =>
                void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, subject: toggle(prev.subject, s.key) }) })
              }
            />
            {s.label}
          </label>
        ))}
      </fieldset>
      <fieldset className={group}>
        <legend className={legend}>Book or kit</legend>
        {TYPES.map((t) => (
          <label key={t.key} htmlFor={`${idPrefix}-t-${t.key}`} className={row}>
            <input
              id={`${idPrefix}-t-${t.key}`}
              type="radio"
              name={`${idPrefix}-type`}
              className={box}
              checked={(TYPES.some((x) => x.key === search.type) ? search.type : "all") === t.key}
              onChange={() => void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, type: t.key }) })}
            />
            {t.label}
          </label>
        ))}
      </fieldset>
      <fieldset className={group}>
        <legend className={legend}>Price</legend>
        <div className="grid grid-cols-2 gap-x-3">
          {PRICE_POINTS.map((cents) => (
            <label key={cents} htmlFor={`${idPrefix}-p-${cents}`} className={`${row} tabular-nums`}>
              <input
                id={`${idPrefix}-p-${cents}`}
                type="checkbox"
                className={box}
                checked={search.price.includes(cents / 100)}
                onChange={() =>
                  void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, price: toggle(prev.price, cents / 100) }) })
                }
              />
              {formatPrice(cents)}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className={group}>
        <legend className={legend}>Availability</legend>
        {STATUSES.map((t) => (
          <label key={t.key} htmlFor={`${idPrefix}-a-${t.key}`} className={row}>
            <input
              id={`${idPrefix}-a-${t.key}`}
              type="radio"
              name={`${idPrefix}-status`}
              className={box}
              checked={(STATUSES.some((x) => x.key === search.status) ? search.status : "all") === t.key}
              onChange={() => void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, status: t.key }) })}
            />
            {t.label}
          </label>
        ))}
      </fieldset>
    </form>
  );
}

function Books() {
  const { products } = Route.useLoaderData();
  const { subjects } = getRouteApi("__root__").useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const results = filterCatalog(products, {
    q: search.q,
    subjects: search.subject,
    type: search.type,
    prices: search.price.map((d) => Math.round(d * 100)),
    status: search.status,
    sort: search.sort,
  }, subjects);
  const books = results.filter((p) => p.kind === "book");
  const kits = results.filter((p) => p.kind === "kit");
  const active =
    search.q !== "" || search.subject.length > 0 || search.type !== "all" || search.price.length > 0 || search.status !== "all";
  const heading =
    search.subject.length === 1 && !search.q
      ? (subjects.find((s) => s.key === search.subject[0])?.label ?? "All books")
      : search.q
        ? `Results for “${search.q}”`
        : "All books";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="border-b pb-6">
        <p className="kicker text-brand-ink">Catalogue</p>
        <h1 className="mt-2 text-4xl font-medium sm:text-5xl">{heading}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex min-w-0 flex-1 basis-60 items-center border-b border-input"
          >
            <label htmlFor="catalogue-q" className="sr-only">
              Search by title
            </label>
            <input
              id="catalogue-q"
              type="search"
              value={search.q}
              onChange={(e) => void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, q: e.target.value }) })}
              placeholder="Search by title"
              className="h-10 w-full min-w-0 bg-transparent outline-hidden placeholder:text-muted-foreground"
            />
          </form>
          <label htmlFor="catalogue-sort" className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Sort</span>
            <select
              id="catalogue-sort"
              value={SORTS.some((s) => s.key === search.sort) ? search.sort : "catalogue"}
              onChange={(e) => void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, sort: e.target.value }) })}
              className="h-10 border-b border-input bg-transparent pr-2"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <Sheet>
            <SheetTrigger className="inline-flex h-10 items-center gap-2 border px-3 text-sm lg:hidden">
              <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters
            </SheetTrigger>
            <SheetContent side="right" className="w-80 max-w-[85vw] overflow-y-auto bg-background">
              <SheetHeader>
                <SheetTitle className="font-display text-xl">Filters</SheetTitle>
              </SheetHeader>
              <div className="px-4 pb-6">
                <Filters idPrefix="m" />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <Filters idPrefix="d" />
        </aside>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p role="status" data-testid="result-count" className="text-muted-foreground">
              {results.length} {results.length === 1 ? "title" : "titles"}
            </p>
            {active && (
              <Link to="/books" className="underline decoration-brand decoration-2 underline-offset-4">
                Clear filters
              </Link>
            )}
          </div>

          {results.length === 0 && (
            <div className="mt-10 max-w-md">
              <h2 className="text-2xl font-medium">Nothing on this shelf</h2>
              <p className="mt-2 text-muted-foreground">
                No title matches every filter you have chosen. Remove one, or clear them all.
              </p>
            </div>
          )}

          {books.length > 0 && (
            <section aria-label="Books" className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
              {books.map((p, i) => (
                <ProductCard key={p.sku} product={p} all={products} priority={i < 4} />
              ))}
            </section>
          )}

          {kits.length > 0 && (
            <section aria-labelledby="kits-heading" className={books.length > 0 ? "mt-16 border-t pt-8" : "mt-6"}>
              <h2 id="kits-heading" className="text-2xl font-medium">
                Kits
              </h2>
              <div className="mt-5 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                {kits.map((p) => (
                  <ProductCard key={p.sku} product={p} all={products} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
