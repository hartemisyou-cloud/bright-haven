import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";

import { AddToBagButton } from "@/components/store/AddToBagButton";
import { CoverFace, KitCover } from "@/components/store/Cover";
import { ProductCard } from "@/components/store/ProductCard";
import {
  ACTIVITIES_PER_WORKBOOK,
  FORMATS,
  formatPrice,
  isWorkshop,
  kitsContaining,
  membersOf,
  type CatalogProduct,
  type ProductDetail,
} from "@/lib/catalog";
import { catalogQueryOptions, productDetailQueryOptions } from "@/lib/catalog.queries";
import { cn } from "@/lib/utils";

function summary(product: CatalogProduct, members: CatalogProduct[]): string {
  if (product.synopsis) return product.synopsis;
  if (product.kind === "kit") {
    return `${product.title}: a Bright Haven kit of ${members.length} workbooks — ${members
      .map((m) => m.title)
      .join(", ")}. Each in PDF and EPUB.`;
  }
  return `${product.title}: a ${product.category} workbook from Bright Haven with ${ACTIVITIES_PER_WORKBOOK} activities. PDF + EPUB, one licence.`;
}

export const Route = createFileRoute("/books/$slug")({
  loader: async ({ params, context }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQueryOptions);
    const product = catalog.products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    const detail = await context.queryClient.ensureQueryData(productDetailQueryOptions(params.slug));
    if (!detail) throw notFound();
    return { catalog, product, detail };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Title not found — Bright Haven" }, { name: "robots", content: "noindex" }] };
    }
    const { product, detail, catalog } = loaderData;
    const members = membersOf(product, catalog.products);
    const title = `${product.title} — Bright Haven`;
    const description = summary(product, members).slice(0, 300);
    const url = `${catalog.origin}/books/${product.slug}`;
    const image = product.frontUrl ? `${catalog.origin}${product.frontUrl}` : null;
    const jsonLd: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": product.kind === "book" ? "Book" : "Product",
      name: product.title,
      description,
      sku: product.sku,
      url,
      brand: { "@type": "Brand", name: "Bright Haven" },
    };
    if (product.kind === "book") {
      jsonLd["publisher"] = { "@type": "Organization", name: "Bright Haven" };
      jsonLd["bookFormat"] = "https://schema.org/EBook";
      jsonLd["inLanguage"] = "en";
      jsonLd["genre"] = product.category;
      if (detail.pages) jsonLd["numberOfPages"] = detail.pages;
    }
    if (image) jsonLd["image"] = image;
    // An offer is only declared once the title can actually be bought.
    if (product.salesEnabled) {
      jsonLd["offers"] = {
        "@type": "Offer",
        price: (product.priceCents / 100).toFixed(2),
        priceCurrency: "USD",
        availability: "https://schema.org/OnlineOnly",
        url,
      };
    }
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: product.kind === "book" ? "book" : "product" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
    };
  },
  notFoundComponent: MissingTitle,
  errorComponent: LoadError,
  component: ProductPage,
});

function MissingTitle() {
  const { slug } = Route.useParams();
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-4xl font-medium">We could not find that title</h1>
      <p className="mt-3 text-muted-foreground">Nothing in the catalogue answers to “{slug}”.</p>
      <Link to="/books" className="mt-6 inline-block underline decoration-brand decoration-2 underline-offset-4">
        Browse all books
      </Link>
    </div>
  );
}

function LoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-3xl font-medium">This title did not load</h1>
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

function Gallery({ product }: { product: CatalogProduct }) {
  const [side, setSide] = useState<"front" | "back">("front");
  return (
    <div>
      <div className="mx-auto w-full max-w-60 sm:max-w-sm">
        <div className="cover-shadow aspect-[2/3] w-full bg-paper-deep">
          <CoverFace product={product} side={side} priority />
        </div>
      </div>
      <div role="group" aria-label="Cover views" className="mt-5 flex justify-center gap-3">
        {(["front", "back"] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={side === s}
            onClick={() => setSide(s)}
            className={cn(
              "w-16 border-b-2 pb-2 text-center",
              side === s ? "border-brand" : "border-transparent opacity-70 hover:opacity-100",
            )}
          >
            <span className="block aspect-[2/3] w-full overflow-hidden">
              <CoverFace product={product} side={s} />
            </span>
            <span className="kicker mt-2 block">{s === "front" ? "Front" : "Back"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Facts({ product, detail, members }: { product: CatalogProduct; detail: ProductDetail; members: CatalogProduct[] }) {
  const rows: [string, string][] =
    product.kind === "book"
      ? [
          ["Subject", product.category],
          ["Activities", String(ACTIVITIES_PER_WORKBOOK)],
          ...(isWorkshop(product)
            ? ([["Type", "Writing workshop with review notes; the exercises have no single solution"]] as [string, string][])
            : []),
          ...(detail.pages ? ([["Pages", String(detail.pages)]] as [string, string][]) : []),
          ["Formats", FORMATS.join(" + ")],
          ["Licence", "One licence, both formats included"],
          ["Delivery", "Digital, after payment is confirmed"],
          ["SKU", product.sku],
        ]
      : [
          ["Contents", `${members.length} workbooks`],
          ["Files", `${members.length * FORMATS.length} (${FORMATS.join(" + ")} for each book)`],
          ["Licence", "One licence, every file included"],
          ["Delivery", "Digital, after payment is confirmed"],
          ["SKU", product.sku],
        ];
  return (
    <dl className="mt-8 divide-y border-y text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-2.5">
          <dt className="text-muted-foreground">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProductPage() {
  const { catalog, product, detail } = Route.useLoaderData();
  const all = catalog.products;
  const isKit = product.kind === "kit";
  const members = membersOf(product, all);
  const separately = members.reduce((sum, m) => sum + m.priceCents, 0);
  const inKits = kitsContaining(product.sku, all);
  const related = all.filter((p) => p.kind === "book" && p.category === product.category && p.sku !== product.sku);
  const hasEditorial = Boolean(detail.description || detail.excerpt || detail.toc.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/books" className="hover:text-foreground hover:underline">
          Books
        </Link>
        <span aria-hidden="true"> / </span>
        {isKit ? (
          <Link to="/collections" className="hover:text-foreground hover:underline">
            Collections
          </Link>
        ) : (
          <span>{product.category}</span>
        )}
      </nav>

      <div className={cn("mt-6 grid gap-10 lg:gap-16", isKit ? "lg:grid-cols-[1.2fr_1fr]" : "md:grid-cols-[1fr_1.15fr]")}>
        {isKit ? <KitCover kit={product} all={all} className="self-start lg:sticky lg:top-28" /> : <Gallery key={product.sku} product={product} />}

        <div>
          <p className="kicker text-brand-ink">{isKit ? `Kit · ${members.length} books` : product.category}</p>
          <h1 className="mt-2 text-4xl leading-[1.05] font-medium sm:text-5xl">{product.title}</h1>
          {product.subtitle && <p className="mt-3 font-display text-xl text-foreground/80 italic">{product.subtitle}</p>}
          {product.synopsis && <p className="mt-5 max-w-prose text-lg leading-relaxed">{product.synopsis}</p>}

          <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
            <p className="font-display text-4xl tabular-nums">{formatPrice(product.priceCents)}</p>
            {isKit && separately > product.priceCents && (
              <p className="pb-1 text-sm text-muted-foreground">
                The books bought separately: {formatPrice(separately)}
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <AddToBagButton product={product} size="lg" />
            {!product.salesEnabled && (
              <p className="text-sm">
                <span className="kicker text-brand-ink">Preview</span>
                <span className="ml-2 text-muted-foreground">Sales not yet open. You can keep it in your bag.</span>
              </p>
            )}
          </div>

          <Facts product={product} detail={detail} members={members} />

          {isKit && (
            <section aria-labelledby="included" className="mt-10">
              <h2 id="included" className="text-2xl font-medium">
                Included in this kit
              </h2>
              <ul className="mt-4 divide-y border-y">
                {members.map((m) => (
                  <li key={m.sku} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4 py-4">
                    <Link to="/books/$slug" params={{ slug: m.slug }} aria-label={`${m.title}, details`} className="block aspect-[2/3]">
                      <CoverFace product={m} />
                    </Link>
                    <div className="min-w-0">
                      <Link to="/books/$slug" params={{ slug: m.slug }} className="font-display text-xl hover:text-brand-ink">
                        {m.title}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {m.category} · {m.sku}
                      </p>
                      <p className="mt-1 text-sm">Files: {FORMATS.map((f) => `${m.title} (${f})`).join(", ")}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!isKit && inKits.length > 0 && (
            <p className="mt-6 text-sm">
              Also part of{" "}
              {inKits.map((k, i) => (
                <span key={k.sku}>
                  {i > 0 && ", "}
                  <Link to="/books/$slug" params={{ slug: k.slug }} className="underline decoration-brand decoration-2 underline-offset-4">
                    {k.title}
                  </Link>
                </span>
              ))}
              .
            </p>
          )}
        </div>
      </div>

      {hasEditorial ? (
        <div className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-12 border-t pt-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-12">
            {detail.description && (
              <section aria-labelledby="about">
                <h2 id="about" className="text-2xl font-medium">
                  About this {isKit ? "kit" : "book"}
                </h2>
                <div className="mt-4 max-w-prose space-y-4 leading-relaxed whitespace-pre-line">{detail.description}</div>
              </section>
            )}
            {detail.excerpt && (
              <section aria-labelledby="excerpt">
                <h2 id="excerpt" className="text-2xl font-medium">
                  An excerpt
                </h2>
                <pre
                  tabIndex={0}
                  aria-label="Excerpt"
                  className="mt-4 overflow-x-auto border-l-2 border-brand bg-secondary/60 p-5 font-mono text-[0.8125rem] leading-relaxed whitespace-pre"
                >
                  {detail.excerpt}
                </pre>
              </section>
            )}
          </div>
          {detail.toc.length > 0 && (
            <section aria-labelledby="contents">
              <h2 id="contents" className="text-2xl font-medium">
                Contents
              </h2>
              <ol className="mt-4 divide-y border-y">
                {detail.toc.map((entry, i) => (
                  <li key={`${i}-${entry}`} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 py-2">
                    <span className="text-sm text-muted-foreground tabular-nums">{i + 1}</span>
                    <span>{entry}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      ) : (
        <p className="mt-16 border-t pt-8 text-muted-foreground">
          The description, contents and an excerpt for this title will be published on this page.
        </p>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16">
          <h2 id="related" className="text-2xl font-medium">
            More in {product.category}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {related.map((p) => (
              <ProductCard key={p.sku} product={p} all={all} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
