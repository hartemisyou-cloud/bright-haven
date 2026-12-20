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
    mutationFn: (input: { action: "run_queue" } | { action: "retry_email"; id: string } | { action: "reprocess_event"; id: string }) =>
      act({ data: input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
  return (
    <AdminPage title="Emails & events" intro="The email outbox and the log of payment events. An email is marked sent only when the email service accepted it; a failed event can be processed again.">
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
        </>
      )}
    </AdminPage>
  );
}
