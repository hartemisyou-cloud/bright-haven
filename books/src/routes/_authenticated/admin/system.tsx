import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { AdminPage, Loading, Notice, Pill, Section, TableWrap, when } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { adminSystem, adminSystemAction } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/system")({ component: System });

function System() {
  const load = useServerFn(adminSystem);
  const act = useServerFn(adminSystemAction);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin", "system"], queryFn: () => load() });
  const m = useMutation({
    mutationFn: (input: { action: "run_queue" } | { action: "retry_email"; id: string } | { action: "reprocess_event"; id: string } | { action: "send_tracking" }) =>
      act({ data: input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
  return (
    <AdminPage title="Emails, events & tracking" intro="The email outbox, the log of payment events, and Meta/Utmify tracking diagnostics. A purchase is visible in Meta only when fbc and fbp are present.">
      <Notice result={m.data} error={m.isError} />
      <Loading state={q} />
      {q.data && (
        <>
          <Section
            title="Email outbox (latest 100)"
            aside={
              <Button size="sm" variant="outline" className="shadow-none" disabled={m.isPending} onClick={() => m.mutate({ action: "run_queue" })}>
                Send queued emails now
              </Button>
            }
          >
            {q.data.emails.length === 0 ? (
              <p className="text-sm text-muted-foreground">No emails have been queued yet.</p>
            ) : (
              <TableWrap label="Email outbox">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>To</th>
                    <th>Status</th>
                    <th>Attempts</th>
                    <th>Created</th>
                    <th>Sent</th>
                    <th>Last error</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.emails.map((e) => (
                    <tr key={e.id}>
                      <td>{e.kind}</td>
                      <td>{e.to_email}</td>
                      <td>
                        <Pill tone={e.status === "sent" ? "good" : e.status === "failed" ? "bad" : "wait"}>{e.status}</Pill>
                      </td>
                      <td>{e.attempts}</td>
                      <td>{when(e.created_at)}</td>
                      <td>{when(e.sent_at)}</td>
                      <td className="max-w-xs text-destructive">{e.last_error}</td>
                      <td>
                        {e.status !== "sent" && (
                          <button type="button" className="underline underline-offset-2" disabled={m.isPending} onClick={() => m.mutate({ action: "retry_email", id: e.id })}>
                            Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </Section>
          <Section title="Payment events (latest 100)">
            {q.data.events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No payment event has been received yet.</p>
            ) : (
              <TableWrap label="Payment events">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Type</th>
                    <th>Mode</th>
                    <th>Status</th>
                    <th>Attempts</th>
                    <th>Received</th>
                    <th>Last error</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.events.map((e) => (
                    <tr key={e.event_id}>
                      <td className="font-mono text-xs">{e.event_id}</td>
                      <td>{e.type}</td>
                      <td>{e.livemode ? <Pill tone="bad">live (refused)</Pill> : "test"}</td>
                      <td>
                        <Pill tone={e.status === "processed" ? "good" : e.status === "failed" ? "bad" : "plain"}>{e.status}</Pill>
                      </td>
                      <td>{e.attempts}</td>
                      <td>{when(e.received_at)}</td>
                      <td className="max-w-xs text-destructive">{e.last_error}</td>
                      <td>
                        {e.status === "failed" && e.order_id && (
                          <button type="button" className="underline underline-offset-2" disabled={m.isPending} onClick={() => m.mutate({ action: "reprocess_event", id: e.event_id })}>
                            Process again
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </Section>
          <Section
            title="Tracking diagnostics"
            aside={
              <Button size="sm" variant="outline" className="shadow-none" disabled={m.isPending} onClick={() => m.mutate({ action: "send_tracking" })}>
                Send pending tracking now
              </Button>
            }
          >
            {q.data.trackingConfig && (
              <p className="mb-3 text-sm">
                {q.data.trackingConfig.ok ? (
                  <Pill tone="good">Meta + Utmify configured</Pill>
                ) : (
                  <>
                    <Pill tone="bad">Tracking config incomplete</Pill>{" "}
                    <span className="text-muted-foreground">Missing: {q.data.trackingConfig.problems.join(", ") || "—"}</span>
                  </>
                )}{" "}
                {q.data.trackingConfig.metaPixelId && <span className="font-mono text-xs text-muted-foreground">Pixel {q.data.trackingConfig.metaPixelId}</span>}
              </p>
            )}
            {(q.data.tracking ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No tracking rows yet. A paid campaign order creates one row per provider.</p>
            ) : (
              <TableWrap label="Tracking outbox">
                <thead>
                  <tr>
                    <th>Provider</th>
                    <th>Event</th>
                    <th>Status</th>
                    <th>Attempts</th>
                    <th>Created</th>
                    <th>Sent</th>
                    <th>Next attempt</th>
                    <th>Last error</th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.tracking.map((t) => (
                    <tr key={t.id}>
                      <td>{t.provider}</td>
                      <td>{t.event_kind}</td>
                      <td>
                        <Pill tone={t.status === "sent" ? "good" : t.status === "failed" ? "bad" : t.status === "blocked" ? "bad" : "wait"}>{t.status}</Pill>
                      </td>
                      <td>{t.attempts}</td>
                      <td>{when(t.created_at)}</td>
                      <td>{when(t.sent_at)}</td>
                      <td>{when(t.next_attempt_at)}</td>
                      <td className="max-w-xs text-destructive">{t.last_error}</td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
            <h3 className="mt-6 text-sm font-semibold">Latest campaign purchases</h3>
            {(q.data.trackingPurchases ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No campaign purchases recorded yet.</p>
            ) : (
              <TableWrap label="Latest campaign purchases">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>SKU</th>
                    <th>Campaign</th>
                    <th>fbc</th>
                    <th>fbp</th>
                    <th>fbclid</th>
                    <th>utm_campaign alias</th>
                    <th>Stripe session</th>
                    <th>Paid</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.trackingPurchases.map((r) => (
                    <tr key={r.id}>
                      <td className="font-mono text-xs">{r.order_id.slice(0, 8)}…</td>
                      <td>{r.ebook_sku}</td>
                      <td>{r.campaign_slug}</td>
                      <td>{r.hasFbc ? <Pill tone="good">yes</Pill> : <Pill tone="bad">missing</Pill>}</td>
                      <td>{r.hasFbp ? <Pill tone="good">yes</Pill> : <Pill tone="bad">missing</Pill>}</td>
                      <td>{r.hasFbclid ? <Pill tone="good">yes</Pill> : <Pill tone="wait">no</Pill>}</td>
                      <td className="max-w-xs">{r.utmCampaignAlias}</td>
                      <td className="font-mono text-xs">{r.stripe_session_id ?? "—"}</td>
                      <td>{when(r.paid_at)}</td>
                      <td>{when(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </Section>
        </>
      )}
    </AdminPage>
  );
}
