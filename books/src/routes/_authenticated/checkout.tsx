import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/catalog";
import { beginCheckout, getCheckoutPreview } from "@/lib/shop.functions";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Bright Haven" },
      { name: "description", content: "Review your order, choose your country and continue to secure payment." },
      { property: "og:title", content: "Checkout — Bright Haven" },
      { property: "og:description", content: "Review your order, choose your country and continue to secure payment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

const policyLink = "underline decoration-brand decoration-2 underline-offset-4";

function Checkout() {
  const cart = useCart();
  const navigate = useNavigate();
  const preview = useServerFn(getCheckoutPreview);
  const begin = useServerFn(beginCheckout);
  const bagKey = cart.skus.join(",");
  // One key per bag: pressing the button twice returns the same order and payment page.
  const idempotencyKey = useMemo(() => (bagKey ? crypto.randomUUID() : ""), [bagKey]);
  const [country, setCountry] = useState("");
  const [immediate, setImmediate] = useState(false);
  const [acknowledge, setAcknowledge] = useState(false);

  const state = useQuery({
    queryKey: ["checkout-preview", bagKey],
    enabled: cart.skus.length > 0,
    queryFn: () => preview({ data: { skus: cart.skus } }),
  });
  const pay = useMutation({
    mutationFn: () =>
      begin({ data: { skus: cart.skus, country, consentImmediate: immediate, consentAcknowledgement: acknowledge, idempotencyKey } }),
    onSuccess: (result) => {
      if (!result.ok) return;
      if (result.url) window.location.assign(result.url);
      else void navigate({ to: "/orders/$orderNumber", params: { orderNumber: result.orderNumber } });
    },
  });

  if (cart.skus.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-4xl font-medium sm:text-5xl">Checkout</h1>
        <p className="mt-4 text-lg text-muted-foreground">Your bag is empty.</p>
        <Button asChild size="lg" className="mt-6 shadow-none">
          <Link to="/books">Browse books</Link>
        </Button>
      </div>
    );
  }

  const data = state.data;
  const blockers: string[] = [];
  if (data) {
    if (!data.paymentsOpen) blockers.push("Payment has not been set up for this shop yet.");
    if (data.countries.length === 0) blockers.push("No countries are open for sale yet.");
    for (const e of data.errors) blockers.push(e.message);
  }
  const closed = blockers.length > 0;
  const ready = Boolean(data) && !closed && country !== "" && immediate && acknowledge;
  const failure = pay.data && !pay.data.ok ? pay.data.errors : null;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (ready) pay.mutate();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">Checkout</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Review and pay</h1>

      {state.isPending && <p className="mt-8 text-muted-foreground">Checking your bag…</p>}
      {state.isError && (
        <p role="alert" className="mt-8 text-destructive">
          We could not check your bag. Please reload the page.
        </p>
      )}

      {data && (
        <form onSubmit={submit} className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-10">
            {closed && (
              <section role="status" aria-labelledby="closed-title" data-testid="checkout-closed" className="border-l-2 border-brand pl-5">
                <h2 id="closed-title" className="text-2xl font-medium">
                  Checkout is closed
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">Nothing can be paid for and nothing will be charged. The reasons:</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm marker:text-brand">
                  {blockers.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <p className="mt-3 text-sm">
                  <Link to="/cart" className={policyLink}>
                    Back to your bag
                  </Link>
                </p>
              </section>
            )}

            <section aria-labelledby="country-title">
              <h2 id="country-title" className="text-2xl font-medium">
                1. Your country
              </h2>
              <label htmlFor="checkout-country" className="mt-3 block text-sm text-muted-foreground">
                The country of the billing address you will give on the payment page. It must be the same.
              </label>
              <select
                id="checkout-country"
                required
                disabled={data.countries.length === 0}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-2 h-11 w-full max-w-sm rounded-md border border-input bg-transparent px-3 disabled:opacity-60"
              >
                <option value="">{data.countries.length === 0 ? "No countries available" : "Choose a country"}</option>
                {data.countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-muted-foreground">We do not sell to Brazil. If your country is not listed, we cannot sell to it.</p>
            </section>

            <section aria-labelledby="consent-title">
              <h2 id="consent-title" className="text-2xl font-medium">
                2. Your confirmations
              </h2>
              <p className="mt-3 max-w-prose text-sm text-muted-foreground">
                Digital books are delivered at once. The law asks us to obtain these two confirmations separately. Please
                read each one.
              </p>
              <div className="mt-4 space-y-4">
                <label htmlFor="consent-immediate" className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm leading-relaxed">
                  <input id="consent-immediate" type="checkbox" className="mt-1 size-4 accent-(--primary)" checked={immediate} onChange={(e) => setImmediate(e.target.checked)} />
                  <span>{data.consent.immediate}</span>
                </label>
                <label htmlFor="consent-acknowledge" className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm leading-relaxed">
                  <input id="consent-acknowledge" type="checkbox" className="mt-1 size-4 accent-(--primary)" checked={acknowledge} onChange={(e) => setAcknowledge(e.target.checked)} />
                  <span>{data.consent.acknowledgement}</span>
                </label>
              </div>
              <p className="mt-4 max-w-prose text-sm text-muted-foreground">
                By paying you accept the{" "}
                <Link to="/policies/$slug" params={{ slug: "terms-of-sale" }} className={policyLink}>
                  Terms of Sale
                </Link>
                , the{" "}
                <Link to="/policies/$slug" params={{ slug: "refunds" }} className={policyLink}>
                  Refund &amp; Cancellation Policy
                </Link>{" "}
                and the{" "}
                <Link to="/policies/$slug" params={{ slug: "copyright-licensing" }} className={policyLink}>
                  licence
                </Link>
                . Your personal data is handled as described in the{" "}
                <Link to="/policies/$slug" params={{ slug: "privacy" }} className={policyLink}>
                  Privacy Policy
                </Link>
                .
              </p>
            </section>
          </div>

          <aside aria-label="Order summary" className="h-fit">
            <h2 className="text-2xl font-medium">Your order</h2>
            <ul className="mt-4 divide-y border-y text-sm">
              {data.lines.map((l) => (
                <li key={l.sku} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
                  <span>
                    <span className="font-display text-base">{l.title}</span>
                    <span className="block text-muted-foreground">
                      {l.files} files · PDF + EPUB · one licence
                    </span>
                  </span>
                  <span className="tabular-nums">{formatPrice(l.priceCents)}</span>
                </li>
              ))}
              {data.lines.length === 0 && <li className="py-3 text-muted-foreground">Nothing in this bag can be bought right now.</li>}
            </ul>
            <dl className="mt-4 flex items-baseline justify-between">
              <dt className="text-muted-foreground">Total, US dollars</dt>
              <dd data-testid="checkout-total" className="font-display text-3xl tabular-nums">
                {formatPrice(data.totalCents)}
              </dd>
            </dl>
            <p className="mt-1 text-sm text-muted-foreground">No tax, shipping or fees are added.</p>
            <Button type="submit" size="lg" disabled={!ready || pay.isPending} className="mt-5 w-full shadow-none">
              {closed ? "Checkout is closed" : pay.isPending ? "Opening the payment page…" : "Continue to secure payment"}
            </Button>
            {!closed && !ready && <p className="mt-2 text-sm text-muted-foreground">Choose your country and tick both confirmations to continue.</p>}
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              You pay on a page hosted by Stripe. Your card is authorised first and charged only after we have checked
              the order.
            </p>
            {(failure || pay.isError) && (
              <div role="alert" className="mt-4 text-sm text-destructive">
                {failure ? failure.map((f) => <p key={f.message}>{f.message}</p>) : <p>We could not start the payment. Nothing was charged.</p>}
              </div>
            )}
          </aside>
        </form>
      )}
    </div>
  );
}
