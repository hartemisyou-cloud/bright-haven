import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { AdminPage, area, input, Loading, Notice, Pill, Section, TableWrap, when } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { adminOrder, adminOrderAction, adminOrders, adminRefund } from "@/lib/admin.functions";
import { formatPrice } from "@/lib/catalog";
import { REJECT_TEXT, STATUS_LABEL, type OrderStatus, type RejectReason } from "@/lib/payment-rules";

export const Route = createFileRoute("/_authenticated/admin/orders")({ component: Orders });

const tone = (s: string) => (s === "paid" ? "good" : s === "pending" ? "wait" : s === "refunded" || s === "partially_refunded" ? "plain" : "bad");

function OrderDetail({ orderId }: { orderId: string }) {
  const load = useServerFn(adminOrder);
  const act = useServerFn(adminOrderAction);
  const refund = useServerFn(adminRefund);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin", "order", orderId], queryFn: () => load({ data: { orderId } }) });
  const [chosen, setChosen] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const action = useMutation({
    mutationFn: (a: "recheck" | "clear_review" | "resend_confirmation") => act({ data: { orderId, action: a } }),
    onSuccess: refresh,
  });
  const doRefund = useMutation({
    mutationFn: () => refund({ data: { orderId, itemIds: chosen, reason } }),
    onSuccess: async () => {
      setChosen([]);
      await refresh();
    },
  });
  const detail = q.data;
  const o = detail?.order;
  if (!detail || !o) return <Loading state={q} />;
  const consent = o.consent && typeof o.consent === "object" && !Array.isArray(o.consent) ? o.consent : {};
  const refundable = o.status === "paid" || o.status === "partially_refunded";
  const downloads =
    o.title_first_downloads && typeof o.title_first_downloads === "object" && !Array.isArray(o.title_first_downloads)
      ? Object.entries(o.title_first_downloads)
      : [];
  const amount = o.order_items.filter((i) => chosen.includes(i.id)).reduce((s, i) => s + i.price_cents, 0);
  return (
    <div className="space-y-6 border-l-2 border-brand pl-4">
      <div>
        <h3 className="font-display text-2xl">
          {o.order_number} <Pill tone={tone(o.status)}>{STATUS_LABEL[o.status as OrderStatus] ?? o.status}</Pill>
        </h3>
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <div>Customer: {o.customer_email}</div>
          <div>
            Total {formatPrice(o.total_cents)} · refunded {formatPrice(o.refunded_cents)}
          </div>
          <div>Placed {when(o.created_at)}</div>
          <div>Paid {when(o.paid_at)}</div>
          <div>
            Country chosen {o.country ?? "—"} · billing {o.billing_country ?? "—"} · card {o.card_country || "—"}
          </div>
          <div className="sm:col-span-2">
            First download per title:{" "}
            {downloads.length > 0 ? downloads.map(([sku, at]) => `${sku} ${when(String(at))}`).join(" · ") : "none (no title has been downloaded)"}
          </div>
          <div className="sm:col-span-2">
            Confirmations: {typeof consent["acceptedAt"] === "string" ? `${when(consent["acceptedAt"])}, wording ${String(consent["version"])}` : "none recorded"}
          </div>
          {o.failure_reason && (
            <div className="sm:col-span-2">
              Reason: {o.failure_reason in REJECT_TEXT ? REJECT_TEXT[o.failure_reason as RejectReason] : o.failure_reason}
            </div>
          )}
        </dl>
        {o.needs_review && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            Needs review: {o.review_note}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" className="shadow-none" disabled={action.isPending} onClick={() => action.mutate("recheck")}>
            Check with Stripe
          </Button>
          <Button size="sm" variant="outline" className="shadow-none" disabled={action.isPending} onClick={() => action.mutate("resend_confirmation")}>
            Resend confirmation email
          </Button>
          {o.needs_review && (
            <Button size="sm" variant="outline" className="shadow-none" disabled={action.isPending} onClick={() => action.mutate("clear_review")}>
              Mark as reviewed
            </Button>
          )}
          <Notice result={action.data} error={action.isError} />
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          doRefund.mutate();
        }}
      >
        <h4 className="font-semibold">Titles and refund</h4>
        <ul className="mt-2 divide-y border-y text-sm">
          {o.order_items.map((i) => (
            <li key={i.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2">
              <input
                id={`refund-${i.id}`}
                type="checkbox"
                className="size-4 accent-(--primary)"
                disabled={!refundable || Boolean(i.refunded_at)}
                checked={chosen.includes(i.id)}
                onChange={(e) => setChosen((c) => (e.target.checked ? [...c, i.id] : c.filter((x) => x !== i.id)))}
              />
              <label htmlFor={`refund-${i.id}`}>
                {i.title} <span className="text-muted-foreground">({i.licensed_skus.join(", ")})</span> {i.refunded_at && <Pill tone="plain">Refunded</Pill>}
              </label>
              <span className="tabular-nums">{formatPrice(i.price_cents)}</span>
            </li>
          ))}
        </ul>
        {refundable && (
          <div className="mt-3 max-w-xl space-y-2">
            <label htmlFor="refund-reason" className="block text-sm">
              Reason (kept with the refund)
              <input id="refund-reason" required minLength={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={`${input} mt-1`} />
            </label>
            <p className="text-xs text-muted-foreground">
              Refunds are sent to Stripe in test mode only. Access to the chosen titles is removed once Stripe confirms the refund; a pending or failed refund removes nothing. A kit is refunded as a whole here: a refund for part of a kit is made by hand in Stripe and never changes access automatically. Without a connected test key nothing happens.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" size="sm" variant="destructive" disabled={chosen.length === 0 || doRefund.isPending} className="shadow-none">
                {doRefund.isPending ? "Refunding…" : `Refund ${formatPrice(amount)}`}
              </Button>
              <Notice result={doRefund.data} error={doRefund.isError} />
            </div>
          </div>
        )}
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h4 className="font-semibold">Refunds</h4>
          <ul className="mt-1 text-sm">
            {detail.refunds.length === 0 && <li className="text-muted-foreground">None</li>}
            {detail.refunds.map((r) => (
              <li key={r.id}>
                {formatPrice(r.amount_cents)} · {r.status} · {when(r.created_at)} · {r.order_item_ids.length > 0 ? `${r.order_item_ids.length} title(s)` : "no titles chosen"} {r.reason && `· ${r.reason}`}
              </li>
            ))}
          </ul>
          <h4 className="mt-4 font-semibold">Emails</h4>
          <ul className="mt-1 text-sm">
            {detail.emails.length === 0 && <li className="text-muted-foreground">None queued</li>}
            {detail.emails.map((m) => (
              <li key={m.id}>
                {m.kind} · <Pill tone={m.status === "sent" ? "good" : m.status === "failed" ? "bad" : "wait"}>{m.status}</Pill> · {m.attempts} attempt(s) {m.last_error && <span className="text-destructive">· {m.last_error}</span>}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold">Payment events</h4>
          <ul className="mt-1 text-sm">
            {detail.events.length === 0 && <li className="text-muted-foreground">None received</li>}
            {detail.events.map((ev) => (
              <li key={ev.event_id}>
                {ev.type} · {ev.status} · {when(ev.received_at)} {ev.last_error && <span className="text-destructive">· {ev.last_error}</span>}
              </li>
            ))}
          </ul>
          <h4 className="mt-4 font-semibold">Downloads</h4>
          <ul className="mt-1 text-sm">
            {detail.downloads.length === 0 && <li className="text-muted-foreground">None</li>}
            {detail.downloads.map((d, i) => (
              <li key={i}>
                {d.sku} {d.format.toUpperCase()} · {when(d.created_at)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Orders() {
  const load = useServerFn(adminOrders);
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["admin", "orders", applied], queryFn: () => load({ data: { search: applied } }) });
  return (
    <AdminPage title="Orders" intro="The latest 100 orders. Open one to see its payment events, emails, downloads and refunds.">
      <form
        role="search"
        className="flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setApplied(search);
        }}
      >
        <label htmlFor="order-search" className="sr-only">
          Search by order number or email
        </label>
        <input id="order-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order number or email" className={input} />
        <Button type="submit" size="sm" variant="outline" className="shadow-none">
          Search
        </Button>
      </form>
      <Loading state={q} />
      {q.data && (
        <Section title={`${q.data.length} order${q.data.length === 1 ? "" : "s"}`}>
          {q.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <TableWrap label="Orders">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Customer</th>
                  <th>Country</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {q.data.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <button type="button" className="font-mono text-xs underline underline-offset-2" aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)}>
                        {o.order_number ?? o.id.slice(0, 8)}
                      </button>
                    </td>
                    <td>
                      <Pill tone={tone(o.status)}>{STATUS_LABEL[o.status as OrderStatus] ?? o.status}</Pill> {o.needs_review && <Pill tone="bad">Review</Pill>}
                    </td>
                    <td className="tabular-nums">{formatPrice(o.total_cents)}</td>
                    <td>{o.customer_email}</td>
                    <td>{o.billing_country ?? o.country ?? "—"}</td>
                    <td>{when(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Section>
      )}
      {open && <OrderDetail key={open} orderId={open} />}
    </AdminPage>
  );
}
