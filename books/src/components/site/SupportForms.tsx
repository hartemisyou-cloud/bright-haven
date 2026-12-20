import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { SUPPORT_KINDS } from "@/lib/site";
import { submitSupportRequest, submitWithdrawal } from "@/lib/support.functions";
import type { SupportResult } from "@/lib/support.server";

const field = "w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs md:text-sm";

function Receipt({ result, withdrawal }: { result: Extract<SupportResult, { ok: true }>; withdrawal: boolean }) {
  return (
    <div role="status" className="mt-8 border-l-2 border-brand pl-5">
      <h2 className="text-2xl font-medium">{withdrawal ? "Your withdrawal is recorded" : "Your message is recorded"}</h2>
      <dl className="mt-4 grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Reference</dt>
        <dd data-testid="support-protocol" className="font-mono">
          {result.protocol}
        </dd>
        <dt className="text-muted-foreground">Received</dt>
        <dd>{new Date(result.receivedAt).toISOString().replace("T", " ").slice(0, 19)} UTC</dd>
      </dl>
      {result.statement && (
        <pre className="mt-4 overflow-x-auto bg-secondary p-4 font-mono text-sm whitespace-pre-wrap">{result.statement}</pre>
      )}
      <p className="mt-4 text-sm leading-relaxed">
        {result.confirmationEmail === "sent"
          ? "A dated confirmation has been sent to your email address."
          : "We could not send the confirmation email yet. Your request is saved; please keep the reference and the date above as your record."}
      </p>
    </div>
  );
}

function useDefaults() {
  const { user } = useAuth();
  return { email: user?.email ?? "" };
}

export function ContactForm() {
  const defaults = useDefaults();
  const send = useServerFn(submitSupportRequest);
  const [kind, setKind] = useState<(typeof SUPPORT_KINDS)[number]["key"]>("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const mutation = useMutation({
    mutationFn: () =>
      send({ data: { kind, name, email: email ?? defaults.email, orderNumber: orderNumber.trim().toUpperCase(), message, website } }),
  });
  const result = mutation.data;

  function submit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  if (result?.ok) return <Receipt result={result} withdrawal={false} />;
  return (
    <form onSubmit={submit} className="mt-8 max-w-xl space-y-5" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" className="text-2xl font-medium">
        Send us a message
      </h2>
      <div className="space-y-2">
        <Label htmlFor="contact-kind">What is it about?</Label>
        <select
          id="contact-kind"
          value={kind}
          onChange={(e) => {
            const next = SUPPORT_KINDS.find((k) => k.key === e.target.value);
            if (next) setKind(next.key);
          }}
          className={field}
        >
          {SUPPORT_KINDS.map((k) => (
            <option key={k.key} value={k.key}>
              {k.label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input id="contact-name" required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input id="contact-email" type="email" required maxLength={254} autoComplete="email" value={email ?? defaults.email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-order">Order number (if you have one)</Label>
        <Input id="contact-order" placeholder="RFO-XXXXXXXXXX" pattern="[Rr][Ff][Oo]-[A-Za-z0-9]{10}" maxLength={14} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <textarea id="contact-message" required minLength={10} maxLength={4000} rows={6} value={message} onChange={(e) => setMessage(e.target.value)} className={field} />
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {(mutation.isError || (result && !result.ok)) && (
        <p role="alert" className="text-sm text-destructive">
          {result && !result.ok ? result.error : "We could not record your message. Please check the fields and try again."}
        </p>
      )}
      <Button type="submit" size="lg" disabled={mutation.isPending} className="shadow-none">
        {mutation.isPending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}

export function WithdrawalForm() {
  const defaults = useDefaults();
  const send = useServerFn(submitWithdrawal);
  const [name, setName] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState("");
  const [summary, setSummary] = useState("");
  const [website, setWebsite] = useState("");
  const mutation = useMutation({
    mutationFn: () =>
      send({ data: { name, email: email ?? defaults.email, orderNumber: orderNumber.trim().toUpperCase(), summary, confirm: true, website } }),
  });
  const result = mutation.data;

  function submit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  if (result?.ok) return <Receipt result={result} withdrawal />;
  return (
    <form onSubmit={submit} className="mt-8 max-w-xl space-y-5" aria-label="Withdraw from contract">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="wd-name">Name</Label>
          <Input id="wd-name" required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="wd-order">Order number</Label>
          <Input id="wd-order" required placeholder="RFO-XXXXXXXXXX" pattern="[Rr][Ff][Oo]-[A-Za-z0-9]{10}" maxLength={14} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="wd-email">Email used for the order</Label>
        <Input id="wd-email" type="email" required maxLength={254} autoComplete="email" value={email ?? defaults.email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="wd-summary">Summary (optional)</Label>
        <textarea id="wd-summary" maxLength={2000} rows={4} aria-describedby="wd-summary-hint" value={summary} onChange={(e) => setSummary(e.target.value)} className={field} />
        <p id="wd-summary-hint" className="text-sm text-muted-foreground">
          For example which titles you are withdrawing from. You do not have to give a reason.
        </p>
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="wd-website">Website</label>
        <input id="wd-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {(mutation.isError || (result && !result.ok)) && (
        <p role="alert" className="text-sm text-destructive">
          {result && !result.ok ? result.error : "We could not record your withdrawal. Please check the fields and try again."}
        </p>
      )}
      <Button type="submit" size="lg" disabled={mutation.isPending} className="shadow-none">
        {mutation.isPending ? "Recording…" : "Confirm withdrawal"}
      </Button>
    </form>
  );
}
