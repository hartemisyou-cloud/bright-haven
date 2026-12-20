import { Link } from "@tanstack/react-router";

import { formatPrice, type CatalogProduct } from "@/lib/catalog";
import { AddToBagButton, SaleStatus } from "./AddToBagButton";
import { ProductCover } from "./Cover";

export function ProductCard({
  product,
  all,
  priority = false,
  compact = false,
}: {
  product: CatalogProduct;
  all: CatalogProduct[];
  priority?: boolean;
  /** Cover, title and price only (shelves on the home page). */
  compact?: boolean;
}) {
  const isKit = product.kind === "kit";
  return (
    <article className="group flex h-full flex-col">
      <Link
        to="/books/$slug"
        params={{ slug: product.slug }}
        aria-label={`${product.title}, details`}
        className="block transition-transform duration-200 group-hover:-translate-y-1"
      >
        <ProductCover product={product} all={all} priority={priority} />
      </Link>
      <p className="kicker mt-3 truncate text-muted-foreground">
        {isKit ? `Kit · ${product.memberSkus.length} books` : product.category}
      </p>
      <h3 className="mt-1 line-clamp-2 min-h-[2.6em] text-[1.05rem] leading-[1.3] font-medium">
        <Link to="/books/$slug" params={{ slug: product.slug }} className="hover:text-brand-ink">
          {product.title}
        </Link>
      </h3>
      <div className="mt-auto flex items-baseline justify-between gap-2 pt-2">
        <p className="font-display text-lg tabular-nums">{formatPrice(product.priceCents)}</p>
        <SaleStatus product={product} className="shrink-0" />
      </div>
      {!compact && (
        <div className="mt-2 flex items-center gap-3">
          <AddToBagButton product={product} />
          <Link
            to="/books/$slug"
            params={{ slug: product.slug }}
            className="text-sm underline decoration-border underline-offset-4 hover:decoration-brand"
          >
            Details<span className="sr-only">: {product.title}</span>
          </Link>
        </div>
      )}
    </article>
  );
}
