import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { AdminPage, area, input, Loading, Notice, when } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { adminPolicies, adminSavePolicy } from "@/lib/admin.functions";
import { policyPath } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/policies")({ component: Policies });

type PolicyRow = Awaited<ReturnType<typeof adminPolicies>>[number];

function Editor({ p }: { p: PolicyRow }) {
  const save = useServerFn(adminSavePolicy);
  const qc = useQueryClient();
  const router = useRouter();
  const [title, setTitle] = useState(p.title);
  const [summary, setSummary] = useState(p.summary);
  const [body, setBody] = useState(p.body.trim());
  const m = useMutation({
    mutationFn: () => save({ data: { slug: p.slug, title, summary, body } }),
    onSuccess: async () => { await Promise.all([qc.invalidateQueries({ queryKey: ["admin"] }), qc.invalidateQueries({ queryKey: ["policy"] }), qc.invalidateQueries({ queryKey: ["site"] })]); await router.invalidate(); },
  });
  return (
    <details className="border-b py-3">
      <summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm">
        <span className="font-display text-lg">{p.title}</span>
        <span className="text-muted-foreground">
          v{p.version} · {when(p.updated_at)}
        </span>
      </summary>
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label htmlFor={`pt-${p.slug}`} className="text-sm">
            Title
            <input id={`pt-${p.slug}`} required value={title} onChange={(e) => setTitle(e.target.value)} className={`${input} mt-1`} />
          </label>
          <label htmlFor={`ps-${p.slug}`} className="text-sm">
            One-line summary
            <input id={`ps-${p.slug}`} value={summary} onChange={(e) => setSummary(e.target.value)} className={`${input} mt-1`} />
          </label>
        </div>
        <label htmlFor={`pb-${p.slug}`} className="block text-sm">
          Text
          <textarea id={`pb-${p.slug}`} required rows={22} value={body} onChange={(e) => setBody(e.target.value)} className={`${area} mt-1 font-mono text-xs leading-relaxed`} />
        </label>
        <p className="text-xs leading-relaxed text-muted-foreground">
          "## " starts a heading, "- " a list item, **bold**, [label](/path). Company details are inserted with {"{{legal_name}}"}, {"{{trading_name}}"},{" "}
          {"{{registered_address}}"}, {"{{registration_number}}"}, {"{{tax_number}}"}, {"{{support_email}}"}, {"{{privacy_email}}"}, {"{{governing_law}}"},{" "}
          {"{{about}}"} and {"{{eligible_countries}}"}. Saving publishes a new version at once and keeps the old one in the history.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" disabled={m.isPending} className="shadow-none">
            {m.isPending ? "Publishing…" : `Publish version ${p.version + 1}`}
          </Button>
          <a href={policyPath(p.slug)} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-2">
            View page
          </a>
          <Notice result={m.data} error={m.isError} />
        </div>
      </form>
    </details>
  );
}

function Policies() {
  const load = useServerFn(adminPolicies);
  const q = useQuery({ queryKey: ["admin", "policies"], queryFn: () => load() });
  return (
    <AdminPage title="Policies" intro="The ten policy and help pages. Each save is a new numbered version; the version in force is recorded with every order.">
      <Loading state={q} />
      {q.data && <div>{q.data.map((p) => <Editor key={`${p.slug}-${p.version}`} p={p} />)}</div>}
    </AdminPage>
  );
}
