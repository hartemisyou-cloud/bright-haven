import { createFileRoute, Link } from "@tanstack/react-router";
import { X } from "lucide-react";

import { ProductCover } from "@/components/store/Cover";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { bagTotalCents, formatPrice } from "@/lib/catalog";
import { catalogQueryOptions } from "@/lib/catalog.queries";

export const Route = createFileRoute("/cart")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Your bag — Bright Haven" },
      { name: "description", content: "The titles saved in your Bright Haven bag." },
      { property: "og:title", content: "Your bag — Bright Haven" },
      { property: "og:description", content: "The titles saved in your Bright Haven bag." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Cart,
});

function Cart() {
  const { products } = Route.useLoaderData();
  const { user } = useAuth();
  const cart = useCart();
  const items = cart.skus.flatMap((sku) => products.find((p) => p.sku === sku) ?? []);
  const onSale = items.length > 0 && items.every((i) => i.salesEnabled);
  const total = bagTotalCents(
    items.map((i) => i.sku),
    products,
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">{onSale ? "Your bag" : "Preview · Sales not yet open"}</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Your bag</h1>

      {items.length === 0 ? (
        <div className="mt-8 max-w-md">
          <p className="text-lg text-muted-foreground">Your bag is empty.</p>
          <Button asChild size="lg" className="mt-6 shadow-none">
            <Link to="/books">Browse books</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <ul aria-label="Items in your bag" className="divide-y border-y">
            {items.map((item) => (
              <li key={item.sku} className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-4 py-4">
                <Link to="/books/$slug" params={{ slug: item.slug }} aria-label={`${item.title}, details`}>
                  <ProductCover product={item} all={products} />
                </Link>
                <div className="min-w-0">
                  <Link to="/books/$slug" params={{ slug: item.slug }} className="font-display text-xl hover:text-brand-ink">
                    {item.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {item.kind === "kit" ? `Kit · ${item.memberSkus.length} books` : item.category} · PDF + EPUB · one licence
                  </p>
                  <button
                    type="button"
                    onClick={() => cart.remove(item.sku)}
                    aria-label={`Remove ${item.title} from bag`}
                    className="mt-2 inline-flex items-center gap-1 text-sm underline underline-offset-4 hover:text-brand-ink"
                  >
                    <X className="size-3.5" aria-hidden="true" /> Remove
                  </button>
                </div>
                <p className="font-display text-xl tabular-nums">{formatPrice(item.priceCents)}</p>
              </li>
            ))}
          </ul>

          <aside aria-label="Summary" className="h-fit">
            <dl className="flex items-baseline justify-between border-b pb-3">
              <dt className="text-muted-foreground">
                Total ({items.length} {items.length === 1 ? "item" : "items"})
              </dt>
              <dd data-testid="bag-total" className="font-display text-3xl tabular-nums">
                {formatPrice(total)}
              </dd>
            </dl>
            {onSale ? (
              <Button asChild size="lg" className="mt-5 w-full shadow-none">
                <Link to="/checkout">{user ? "Go to checkout" : "Sign in to check out"}</Link>
              </Button>
            ) : (
              <Button type="button" size="lg" disabled className="mt-5 w-full shadow-none">
                Sales not yet open
              </Button>
            )}
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {onSale
                ? "You choose your country and confirm the delivery terms at checkout. Payment is made on a secure page hosted by Stripe."
                : "This is a preview of the catalogue. Payment is not available for these titles yet, and nothing will be charged. Your bag is kept for when sales open."}
            </p>
            {!onSale && user && (
              <p className="mt-3 text-sm">
                <Link to="/checkout" className="underline decoration-brand decoration-2 underline-offset-4">
                  See what is still needed at checkout
                </Link>
              </p>
            )}
            {!user && (
              <p className="mt-3 text-sm leading-relaxed">
                <Link to="/auth" className="underline decoration-brand decoration-2 underline-offset-4">
                  Sign in
                </Link>{" "}
                to keep this bag with your account. Until then it is saved on this device.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
