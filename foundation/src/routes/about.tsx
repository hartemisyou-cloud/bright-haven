import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CTABanner } from "@/components/site/CTABanner";
import {
  HeartHandshake,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Zap,
} from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "About Us — Bright Haven Foundation" },
      { name: "description", content: "Learn about Bright Haven Foundation and its mission to connect people seeking help with supporters." },
      { property: "og:title", content: "About Us — Bright Haven Foundation" },
      { property: "og:description", content: "We refuse to let families face the impossible alone. Meet the people behind Bright Haven Foundation." },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  { icon: ShieldCheck, title: "Radical Transparency", body: "Read campaign stories and contact us with questions about a campaign or contribution." },
  { icon: HeartHandshake, title: "People, Not Numbers", body: "Behind every progress bar is a real name, a real story, a real fight. We never forget that." },
  { icon: UsersRound, title: "Communities That Show Up", body: "We turn neighbors into lifelines — one campaign, one gift, one act of courage at a time." },
  { icon: Lightbulb, title: "Payment Information", body: "Payments use a secure, SSL-encrypted checkout. See the refund policy for review requests." },
  { icon: Zap, title: "Speed When It Matters", body: "Contact us about starting a campaign and the next steps." },
  { icon: Sparkles, title: "No One Turned Away", body: "Every family, every cause, every community. No gatekeepers. No politics. Just help." },
];

function AboutPage() {
  return (
    <SiteLayout>
      <section className="bg-warm py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-highlight">About Bright Haven Foundation</span>
          <h1 className="mt-4 text-4xl font-bold text-navy sm:text-5xl">
            We refuse to let families face the impossible alone.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Bright Haven Foundation exists for one reason: to make sure that when life breaks a family, strangers become their lifeline — fast, safely, and without shame.
          </p>
        </div>
      </section>


      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Our mission" title="Nobody fights alone on our watch." />
            <p className="mt-6 text-muted-foreground">
              Campaign stories describe people seeking support with medical care, housing and other needs. Read each appeal before deciding to contribute.
            </p>
          </div>
          <div className="rounded-2xl border bg-sunrise p-8 text-primary-foreground shadow-lift">
            <HeartHandshake className="h-10 w-10" />
            <p className="mt-4 text-2xl font-semibold leading-snug">Our mission is to connect people seeking help with supporters. Contact us for information about a campaign or a donation.</p>
          </div>

        </div>
      </section>

      <section className="bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading align="center" eyebrow="What we stand for" title="Our values" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl border bg-background p-6 shadow-soft">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-highlight">
                  <v.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-navy">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="For organizers" title="How it works" />
        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {[
            { n: "01", t: "Create your campaign", d: "Walk through our simple wizard — story, goal, and photos in minutes." },
            { n: "02", t: "Review & approval", d: "Contact us about the campaign review process." },
            { n: "03", t: "Share it", d: "Rally your network and start receiving support the moment you go live." },
            { n: "04", t: "Receive funds", d: "Contact us about funds and next steps." },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl border bg-card p-6 shadow-soft">
              <div className="text-3xl font-bold text-highlight">{s.n}</div>
              <h3 className="mt-3 text-lg font-semibold text-navy">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <CTABanner title="Someone needs you. Right now." subtitle="Pick a campaign. Change a life. It really is that simple." />
      </section>
    </SiteLayout>
  );
}
