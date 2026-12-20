import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { ReactNode } from "react";

import { AdminPage, Loading, Pill, Section, when } from "@/components/admin/ui";
import { adminOverview } from "@/lib/admin.functions";
import { countryName } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Status });

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b py-2.5 text-sm sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

function Status() {
  const load = useServerFn(adminOverview);
  const q = useQuery({ queryKey: ["admin", "overview"], queryFn: () => load() });
  const d = q.data;
  return (
    <AdminPage title="Status" intro="What is set up and what still blocks a sale. Secret values are never shown here, only whether they are present.">
      <Loading state={q} />
      {d && (
        <>
          <Section title="Can anything be sold right now?">
            <p data-testid="admin-sales-state" className="text-lg">
              {d.payments.ready && d.eligibleCountries.length > 0 && d.catalogue.onSale > 0 ? (
                <Pill tone="good">Checkout is open (Stripe test mode)</Pill>
              ) : (
                <Pill tone="wait">Checkout is closed</Pill>
              )}
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm marker:text-brand">
              {d.payments.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
              {d.eligibleCountries.length === 0 && (
                <li>
                  No eligible countries are set.{" "}
                  <Link to="/admin/settings" className="underline underline-offset-2">
                    Company
                  </Link>
                </li>
              )}
              {d.catalogue.onSale === 0 && (
                <li>
                  No product has sales switched on.{" "}
                  <Link to="/admin/products" className="underline underline-offset-2">
                    Products
                  </Link>
                </li>
              )}
              {!d.companyFilled && <li>The company's legal name and support email are empty, so the policies show "not yet published".</li>}
            </ul>
          </Section>

          <Section title="Stripe">
            <dl>
              <Row label="Mode">
                {d.payments.mode} <span className="text-muted-foreground">(live keys are refused by the server)</span>
              </Row>
              <Row label="Account country">{d.payments.accountCountry ? `${countryName(d.payments.accountCountry)} (${d.payments.accountCountry})` : "Not recorded"}</Row>
              <Row label="Connection">{d.payments.stripeReachable === "ok" ? <Pill tone="good">Reachable</Pill> : d.payments.stripeReachable === "not_checked" ? "Not checked: no usable key" : <Pill tone="bad">{d.payments.stripeReachable}</Pill>}</Row>
              <Row label="Webhook signing secret">{d.payments.webhookSecretSet ? <Pill tone="good">Present</Pill> : <Pill tone="wait">Missing</Pill>}</Row>
              <Row label="Webhook address">
                <code className="font-mono text-xs">{d.payments.siteUrl ?? "https://your-site"}{d.payments.webhookPath}</code>
              </Row>
              <Row label="Events to send">
                <code className="font-mono text-xs">{d.payments.handledEvents.join(", ")}</code>
              </Row>
              <Row label="Last event received">{d.payments.lastEvent ? `${d.payments.lastEvent.type} · ${d.payments.lastEvent.status} · ${when(d.payments.lastEvent.received_at)}` : "None yet"}</Row>
            </dl>
          </Section>

          <Section title="Email">
            <dl>
              <Row label="Sending">{d.email.ready ? <Pill tone="good">Set up</Pill> : <Pill tone="wait">Not set up</Pill>}</Row>
              {d.email.problems.map((p) => (
                <Row key={p} label="Missing">
                  {p}
                </Row>
              ))}
              <Row label="Sender">{d.email.from ?? "—"}</Row>
              <Row label="Queued / failed">
                {d.counts.emailsQueued} queued, {d.counts.emailsFailed} failed
              </Row>
            </dl>
          </Section>

          <Section title="Shop">
            <dl>
              <Row label="Eligible countries">{d.eligibleCountries.length > 0 ? d.eligibleCountries.map(countryName).join(", ") : "None"} (Brazil is always blocked)</Row>
              <Row label="Products">
                {d.catalogue.products} in the catalogue, {d.catalogue.onSale} on sale
              </Row>
              <Row label="Book files">
                {d.catalogue.booksWithBothFiles} of {d.catalogue.books} books have both PDF and EPUB
              </Row>
              <Row label="Orders">
                {d.counts.paidOrders} paid, {d.counts.pendingOrders} awaiting payment, {d.counts.needsReview} need review
              </Row>
              <Row label="Failed payment events">{d.counts.eventsFailed}</Row>
              <Row label="Open support requests">{d.counts.supportOpen}</Row>
            </dl>
          </Section>
        </>
      )}
    </AdminPage>
  );
}
