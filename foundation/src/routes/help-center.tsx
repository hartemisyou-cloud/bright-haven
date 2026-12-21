import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Search } from "lucide-react";

export const Route = createFileRoute("/help-center")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Help Center — Bright Haven Foundation" },
      { name: "description", content: "Answers to common questions about starting a campaign, donating, and keeping your account safe on Bright Haven Foundation." },
      { property: "og:title", content: "Help Center — Bright Haven Foundation" },
      { property: "og:description", content: "FAQs about campaigns, donations, and account security." },
    ],
  }),
  component: HelpPage,
});

const SECTIONS: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: "Campaigns",
    items: [
      { q: "How do I start a campaign?", a: "Click 'Start a Campaign' in the top navigation, choose the type that fits your situation, and walk through the five-step wizard. It usually takes under 15 minutes." },
      { q: "How long does approval take?", a: "Contact us about campaign review and availability; no approval deadline is promised." },
      { q: "Can I edit my campaign after it goes live?", a: "Contact us to request a correction to your campaign." },
      { q: "What is the minimum and maximum goal?", a: "The minimum is $100 and there is no maximum. We recommend starting with a realistic goal — you can always raise it later." },
      { q: "What if my campaign exceeds its goal?", a: "You keep raising. Nothing pauses when you hit your goal — donations continue as long as the campaign is active." },
      { q: "Can I withdraw funds before the campaign ends?", a: "Contact us for information about funds; no transfer deadline is promised." },
    ],
  },
  {
    title: "Donations",
    items: [
      { q: "Is my donation protected?", a: "Refund requests are reviewed case by case under our Refund & Cancellation Policy." },
      { q: "Can I donate anonymously?", a: "This site does not display a public donor list." },
      { q: "What payment methods do you accept?", a: "The available payment methods are shown on the secure checkout page." },
      { q: "What is your refund policy?", a: "Refund requests, including concerns about misuse or fraud, are reviewed case by case. See our Refund Policy." },
    ],
  },
  {
    title: "Account & Security",
    items: [
      { q: "Do I need an account to donate?", a: "No account is required to donate. Keep the receipt supplied after payment." },
      { q: "How is my data protected?", a: "We use industry-standard SSL encryption and never store your full card details. Payment processing is handled by PCI-compliant providers." },
      { q: "How do I report a suspicious campaign?", a: "Contact us with the campaign link and details of your concern." },
    ],
  },
];

function HelpPage() {
  const [q, setQ] = useState("");
  return (
    <SiteLayout>
      <section className="bg-warm py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <SectionHeading align="center" eyebrow="Help center" title="How can we help?" />
          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search questions..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 h-12" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        {SECTIONS.map((s) => {
          const items = s.items.filter((i) => (q ? (i.q + i.a).toLowerCase().includes(q.toLowerCase()) : true));
          if (items.length === 0) return null;
          return (
            <div key={s.title} className="mb-12">
              <h2 className="text-2xl font-bold text-navy">{s.title}</h2>
              <Accordion type="single" collapsible className="mt-4">
                {items.map((i, idx) => (
                  <AccordionItem key={idx} value={`${s.title}-${idx}`}>
                    <AccordionTrigger className="text-left">{i.q}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{i.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          );
        })}

        <div className="mt-16 rounded-2xl border bg-card p-8 text-center shadow-soft">
          <h3 className="text-xl font-semibold text-navy">Still have questions?</h3>
          <p className="mt-2 text-sm text-muted-foreground">Contact us with your question.</p>
          <Button asChild className="mt-4"><Link to="/contact">Contact Support</Link></Button>
        </div>
      </section>
    </SiteLayout>
  );
}
