import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/catalog";
import { REJECT_TEXT, STATUS_LABEL, type OrderStatus, type RejectReason } from "@/lib/payment-rules";
import { refreshOrder } from "@/lib/shop.functions";

export const Route = createFileRoute("/_authenticated/orders/$orderNumber")({
  head: ({ params }) => ({
    meta: [
      { title: `Order ${params.orderNumber} — Bright Haven` },
      { name: "description", content: "The status and contents of your Bright Haven order." },
      { property: "og:title", content: `Order ${params.orderNumber} — Bright Haven` },
      { property: "og:description", content: "The status and contents of your Bright Haven order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderPage,
});

const EXPLAIN: Record<OrderStatus, string> = {
  pending:
    "We are waiting for the payment to be confirmed. This page updates by itself. Nothing is delivered until the payment is confirmed.",
  failed: "The payment was declined, so nothing was charged. You can try again from your bag.",
  expired: "The payment page expired before a payment was made. Nothing was charged.",
  cancelled: "This order was cancelled. Nothing was charged.",
  rejected: "We could not accept this payment, so the card authorisation was released and nothing was charged.",
  paid: "Payment confirmed. Your books are in My Library.",
  partially_refunded: "Part of this order has been refunded. Access to the refunded titles has been removed.",
  refunded: "This order has been refunded in full and access to its titles has been removed.",
};

const stamp = (iso: string) => `${new Date(iso).toISOString().replace("T", " ").slice(0, 16)} UTC`;

function OrderPage() {
  const { orderNumber } = Route.useParams();
  const refresh = useServerFn(refreshOrder);
  const order = useQuery({
    queryKey: ["order", orderNumber],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          "id,order_number,status,total_cents,refunded_cents,created_at,paid_at,country,failure_reason,consent,title_first_downloads,checkout_url,checkout_expires_at,order_items(id,title,price_cents,kind,files,refunded_at)",
        )
        .eq("order_number", orderNumber)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    refetchInterval: (q) => (q.state.data?.status === "pending" ? 4000 : false),
  });
  const status = order.data?.status as OrderStatus | undefined;

  // While the payment is unconfirmed, ask the server to check it with the payment provider.
  // Delivery never depends on this: the provider also notifies the server directly.
  const checks = useRef(0);
  useEffect(() => {
    if (status !== "pending") return;
    const tick = () => {
      if (checks.current >= 12) return;
      checks.current += 1;
      void refresh({ data: { orderNumber } }).catch(() => undefined);
    };
    tick();
    const timer = window.setInterval(tick, 10_000);
    return () => window.clearInterval(timer);
  }, [status, orderNumber, refresh]);

  if (order.isPending) return <p className="mx-auto max-w-4xl px-4 py-16 text-muted-foreground sm:px-6">Loading your order…</p>;
  if (order.isError) {
    return (
      <p role="alert" className="mx-auto max-w-4xl px-4 py-16 text-destructive sm:px-6">
        We could not load this order. Please try again.
      </p>
    );
  }
  const o = order.data;
  if (!o || !status) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-medium">Order not found</h1>
        <p className="mt-3 text-muted-foreground">There is no order {orderNumber} on this account.</p>
        <Link to="/account" className="mt-6 inline-block underline decoration-brand decoration-2 underline-offset-4">
          My Account
        </Link>
      </div>
    );
  }
  const consent = o.consent && typeof o.consent === "object" && !Array.isArray(o.consent) ? o.consent : null;
  // Downloads are recorded per title: one title's download says nothing about the others.
  const downloads = o.title_first_downloads && typeof o.title_first_downloads === "object" && !Array.isArray(o.title_first_downloads) ? o.title_first_downloads : {};
  const reason = o.failure_reason && o.failure_reason in REJECT_TEXT ? REJECT_TEXT[o.failure_reason as RejectReason] : null;
  const canResume = status === "pending" && o.checkout_url && o.checkout_expires_at && new Date(o.checkout_expires_at).getTime() > Date.now();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">Order {o.order_number}</p>
      <h1 data-testid="order-status" className="mt-2 text-4xl font-medium sm:text-5xl">
        {STATUS_LABEL[status]}
      </h1>
      <p role="status" className="mt-4 max-w-prose text-lg leading-relaxed">
        {EXPLAIN[status]}
      </p>
      {status === "rejected" && reason && <p className="mt-2 max-w-prose text-muted-foreground">{reason}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        {(status === "paid" || status === "partially_refunded") && (
          <Button asChild size="lg" className="shadow-none">
            <Link to="/library">Open My Library</Link>
          </Button>
        )}
        {canResume && o.checkout_url && (
          <Button asChild size="lg" className="shadow-none">
            <a href={o.checkout_url}>Return to the payment page</a>
          </Button>
        )}
        {(status === "failed" || status === "expired" || status === "cancelled") && (
          <Button asChild size="lg" variant="outline" className="shadow-none">
            <Link to="/cart">Back to your bag</Link>
          </Button>
        )}
      </div>

      <section aria-labelledby="order-items" className="mt-10 border-t pt-8">
        <h2 id="order-items" className="text-2xl font-medium">
          What this order contains
        </h2>
        <ul className="mt-4 divide-y border-y">
          {o.order_items.map((item) => (
            <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4">
              <div>
                <p className="font-display text-xl">{item.title}</p>
                <ul className="mt-1 text-sm text-muted-foreground">
                  {Array.isArray(item.files) &&
                    item.files.map((f, i) =>
                      f && typeof f === "object" && !Array.isArray(f) ? (
                        <li key={i}>
                          {String(f["title"])} ({String(f["format"]).toUpperCase()})
                          {typeof downloads[String(f["sku"])] === "string" && (
                            <span data-testid="title-first-download"> · first downloaded {stamp(String(downloads[String(f["sku"])]))}</span>
                          )}
                        </li>
                      ) : null,
                    )}
                </ul>
                {item.refunded_at && <p className="mt-1 kicker text-brand-ink">Refunded</p>}
              </div>
              <p className="font-display text-xl tabular-nums">{formatPrice(item.price_cents)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid max-w-sm grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Total, US dollars</dt>
          <dd className="text-right font-display text-lg tabular-nums">{formatPrice(o.total_cents)}</dd>
          {o.refunded_cents > 0 && (
            <>
              <dt className="text-muted-foreground">Refunded</dt>
              <dd className="text-right tabular-nums">{formatPrice(o.refunded_cents)}</dd>
            </>
          )}
          <dt className="text-muted-foreground">Placed</dt>
          <dd className="text-right">{stamp(o.created_at)}</dd>
          {o.paid_at && (
            <>
              <dt className="text-muted-foreground">Paid</dt>
              <dd className="text-right">{stamp(o.paid_at)}</dd>
            </>
          )}
        </dl>
      </section>

      {consent && typeof consent["immediate"] === "string" && typeof consent["acknowledgement"] === "string" && (
        <section aria-labelledby="order-consent" className="mt-10 border-t pt-8">
          <h2 id="order-consent" className="text-2xl font-medium">
            What you confirmed at checkout
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {typeof consent["acceptedAt"] === "string" ? stamp(consent["acceptedAt"]) : ""} · wording version {String(consent["version"])}
          </p>
          <ol className="mt-3 max-w-prose list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            <li>{consent["immediate"]}</li>
            <li>{consent["acknowledgement"]}</li>
          </ol>
        </section>
      )}

      <p className="mt-10 border-t pt-6 text-sm">
        Need help with this order?{" "}
        <Link to="/contact" className="underline decoration-brand decoration-2 underline-offset-4">
          Contact Us
        </Link>{" "}
        ·{" "}
        <Link to="/withdraw" className="underline decoration-brand decoration-2 underline-offset-4">
          Withdraw from contract here
        </Link>
      </p>
    </div>
  );
}
