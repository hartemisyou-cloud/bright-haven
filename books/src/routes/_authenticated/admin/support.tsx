import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { AdminPage, area, input, Loading, Notice, Pill, when } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { adminSupport, adminUpdateSupport } from "@/lib/admin.functions";
import { supportKindLabel } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/support")({ component: Support });

type Request = Awaited<ReturnType<typeof adminSupport>>[number];

function RequestCard({ r }: { r: Request }) {
  const update = useServerFn(adminUpdateSupport);
  const qc = useQueryClient();
  const [status, setStatus] = useState(r.status);
  const [notes, setNotes] = useState(r.admin_notes);
  const m = useMutation({
    mutationFn: () => update({ data: { id: r.id, status: status === "in_progress" || status === "resolved" ? status : "open", notes } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
  return (
    <li className="py-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <code className="font-mono text-xs">{r.protocol}</code>
        <Pill tone={r.kind === "withdrawal" ? "wait" : "plain"}>{supportKindLabel(r.kind)}</Pill>
        <Pill tone={r.status === "resolved" ? "good" : r.status === "open" ? "bad" : "wait"}>{r.status.replace("_", " ")}</Pill>
        <span className="text-muted-foreground">{when(r.created_at)}</span>
      </div>
      <p className="mt-2 text-sm">
        {r.name} · <a href={`mailto:${r.email}`} className="underline underline-offset-2">{r.email}</a>
        {r.order_number && <> · order <code className="font-mono text-xs">{r.order_number}</code></>}
      </p>
      <pre className="mt-2 max-w-prose overflow-x-auto bg-secondary p-3 font-sans text-sm whitespace-pre-wrap">{r.statement ?? r.message}</pre>
      <form
        className="mt-3 grid max-w-2xl gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]"
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate();
        }}
      >
        <label htmlFor={`st-${r.id}`} className="text-sm">
          Status
          <select id={`st-${r.id}`} value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} mt-1`}>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
        <label htmlFor={`nt-${r.id}`} className="text-sm">
          Internal notes
          <textarea id={`nt-${r.id}`} rows={2} maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${area} mt-1`} />
        </label>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Button type="submit" size="sm" variant="outline" disabled={m.isPending} className="shadow-none">
            Save
          </Button>
          <Notice result={m.data} error={m.isError} />
        </div>
      </form>
    </li>
  );
}

function Support() {
  const load = useServerFn(adminSupport);
  const q = useQuery({ queryKey: ["admin", "support"], queryFn: () => load() });
  return (
    <AdminPage title="Support" intro="Messages from the contact form and withdrawals from contract, newest first. Replies are sent from your own mailbox; this page keeps the record and its status. A withdrawal is refunded from the order in Orders.">
      <Loading state={q} />
      {q.data &&
        (q.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No requests yet.</p>
        ) : (
          <ul className="divide-y border-y">
            {q.data.map((r) => (
              <RequestCard key={`${r.id}-${r.status}-${r.admin_notes}`} r={r} />
            ))}
          </ul>
        ))}
    </AdminPage>
  );
}
