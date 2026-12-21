import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Mail, Clock } from "lucide-react";
import { brand } from "@/config/brand";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contact Us — Bright Haven Foundation" },
      { name: "description", content: "Get in touch with Bright Haven Foundation. Support, partnerships, campaign questions, and press inquiries welcome." },
      { property: "og:title", content: "Contact Us — Bright Haven Foundation" },
      { property: "og:description", content: "Contact us with questions about campaigns or donations." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [subject, setSubject] = useState("Support");

  return (
    <SiteLayout>
      <section className="bg-warm py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <SectionHeading align="center" eyebrow="Contact" title="We'd love to hear from you" subtitle="Whether you need help, want to partner with us, or just want to say hello — send us a note." />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {sent ? (
            <div className="rounded-2xl border bg-card p-10 text-center shadow-soft">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-navy">Message not sent</h2>
              <p className="mt-2 text-muted-foreground">This form has not sent your message. Please use the email address shown on this page.</p>
              <Button className="mt-6" onClick={() => setSent(false)}>Send another</Button>
            </div>
          ) : (
            <form
              className="space-y-5 rounded-2xl border bg-card p-8 shadow-soft"
              onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Name</Label><Input required className="mt-1.5" /></div>
                <div><Label>Email</Label><Input type="email" required className="mt-1.5" /></div>
              </div>
              <div>
                <Label>Subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Support">Support</SelectItem>
                    <SelectItem value="Campaign question">Campaign question</SelectItem>
                    <SelectItem value="Partnership">Partnership</SelectItem>
                    <SelectItem value="Press">Press</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Message</Label><Textarea rows={6} required className="mt-1.5" /></div>
              <Button type="submit" size="lg">Send message</Button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-highlight">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-navy">Email support</div>
                <a href={`mailto:${brand.supportEmail}`} className="text-sm text-muted-foreground hover:text-highlight">{brand.supportEmail}</a>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-highlight">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-navy">Response time</div>
                <div className="text-sm text-muted-foreground">Contact us by email</div>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </SiteLayout>
  );
}
