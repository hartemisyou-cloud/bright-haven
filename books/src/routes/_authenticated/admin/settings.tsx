import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { AdminPage, area, input, Loading, Notice, Section } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { adminOverview, adminSaveSettings } from "@/lib/admin.functions";
import { countryName, type MerchantSettings } from "@/lib/site";
import { getSite } from "@/lib/site.functions";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: Settings });

const FIELDS: { key: keyof Omit<MerchantSettings, "eligibleCountries">; label: string; hint: string; long?: boolean; type?: string; code?: boolean }[] = [
  { key: "legalName", label: "Legal name", hint: "The company or person that sells. Shown in the policies, the footer and emails." },
  { key: "tradingName", label: "Trading name", hint: "If different from the legal name." },
  { key: "registrationNumber", label: "Registration number", hint: "Company or business registration." },
  { key: "taxNumber", label: "Tax number", hint: "VAT or other tax identifier, if you have one." },
  { key: "registeredAddress", label: "Registered address", hint: "One line per row.", long: true },
  { key: "businessCountry", label: "Company country", hint: "Two-letter code of the country where the company is established, for example US or GB. Leave empty if not decided.", code: true },
  { key: "businessPhone", label: "Business telephone", hint: "With the country code, for example +44 20 0000 0000. Leave empty if there is none; it is then not shown anywhere.", type: "tel" },
  { key: "supportEmail", label: "Support email", hint: "Shown to customers; also receives a copy of each support request.", type: "email" },
  { key: "privacyEmail", label: "Privacy email", hint: "If empty, the support email is used.", type: "email" },
  { key: "governingLaw", label: "Governing law and courts", hint: "For example the law and courts of your country. Shown in the terms." },
  { key: "about", label: "About text", hint: "Your own words for the About Us page.", long: true },
];

function Form({ initial, initialStripeCountry }: { initial: MerchantSettings; initialStripeCountry: string }) {
  const save = useServerFn(adminSaveSettings);
  const qc = useQueryClient();
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [countries, setCountries] = useState(initial.eligibleCountries.join(", "));
  const [stripeCountry, setStripeCountry] = useState(initialStripeCountry);
  const list = countries.split(/[\s,]+/).map((c) => c.trim().toUpperCase()).filter(Boolean);
  const m = useMutation({
    mutationFn: () => save({ data: { ...s, businessCountry: s.businessCountry.trim().toUpperCase(), eligibleCountries: list, stripeAccountCountry: stripeCountry.trim().toUpperCase() } }),
    onSuccess: async () => { await Promise.all([qc.invalidateQueries({ queryKey: ["site"] }), qc.invalidateQueries({ queryKey: ["admin"] })]); await router.invalidate(); },
  });
  return (
    <form
      className="space-y-10"
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate();
      }}
    >
      <Section title="Company details">
        <div className="grid gap-5 md:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} htmlFor={`set-${f.key}`} className={`text-sm ${f.long ? "md:col-span-2" : ""}`}>
              {f.label}
              {f.long ? (
                <textarea id={`set-${f.key}`} rows={3} value={s[f.key]} onChange={(e) => setS({ ...s, [f.key]: e.target.value })} className={`${area} mt-1`} />
              ) : (
                <input
                  id={`set-${f.key}`}
                  type={f.type ?? "text"}
                  value={s[f.key]}
                  onChange={(e) => setS({ ...s, [f.key]: e.target.value })}
                  {...(f.code ? { maxLength: 2, pattern: "[A-Za-z]{2}", autoCapitalize: "characters" } : {})}
                  {...(f.type === "tel" ? { maxLength: 30, pattern: "\\+?[0-9][0-9 ().\\-]{5,28}", inputMode: "tel" as const } : {})}
                  className={`${input} mt-1 ${f.code ? "max-w-24 font-mono uppercase" : ""}`}
                />
              )}
              <span className="mt-1 block text-xs text-muted-foreground">{f.hint}</span>
            </label>
          ))}
        </div>
      </Section>
      <Section title="Eligible countries">
        <label htmlFor="set-countries" className="block max-w-xl text-sm">
          Two-letter country codes, separated by commas
          <input id="set-countries" value={countries} onChange={(e) => setCountries(e.target.value)} placeholder="US, GB, DE" className={`${input} mt-1 font-mono`} />
        </label>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          Only customers whose billing address is in one of these countries can buy. An empty list keeps checkout closed. Brazil (BR) is always refused,
          here and at payment.
        </p>
        <p className="mt-2 text-sm">{list.length > 0 ? list.map((c) => `${countryName(c)} (${c})`).join(", ") : "No countries: checkout is closed."}</p>
      </Section>
      <Section title="Private payment details">
        <label htmlFor="set-stripe-country" className="block max-w-xl text-sm">
          Country of the Stripe account
          <input
            id="set-stripe-country"
            value={stripeCountry}
            onChange={(e) => setStripeCountry(e.target.value)}
            maxLength={2}
            pattern="[A-Za-z]{2}"
            placeholder="—"
            className={`${input} mt-1 max-w-24 font-mono uppercase`}
          />
        </label>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          Two-letter code. Kept privately for the admin area only: it is never shown on the site, in policies or in emails.
        </p>
      </Section>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={m.isPending} className="shadow-none">
          {m.isPending ? "Saving…" : "Save company details"}
        </Button>
        <Notice result={m.data} error={m.isError} />
      </div>
    </form>
  );
}

function Settings() {
  const load = useServerFn(getSite);
  const loadPrivate = useServerFn(adminOverview);
  const q = useQuery({ queryKey: ["admin", "settings"], queryFn: () => load() });
  const p = useQuery({ queryKey: ["admin", "overview"], queryFn: () => loadPrivate() });
  return (
    <AdminPage title="Company" intro="These details appear in the policies, the footer, the About and Contact pages and in emails. Empty fields show as “not yet published”; an empty telephone or country is simply left out. Nothing here is filled in for you.">
      <Loading state={q} />
      <Loading state={p} />
      {q.data && p.data && (
        <Form
          key={JSON.stringify([q.data.settings, p.data.payments.accountCountry])}
          initial={q.data.settings}
          initialStripeCountry={p.data.payments.accountCountry}
        />
      )}
    </AdminPage>
  );
}
