import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { EventCard } from "@/components/site/EventCard";
import { CTABanner } from "@/components/site/CTABanner";
import { events } from "@/data/mockData";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Events — Bright Haven Foundation" },
      { name: "description", content: "Upcoming galas, fundraisers, fairs, and community events hosted with our partner causes." },
      { property: "og:title", content: "Events — Bright Haven Foundation" },
      { property: "og:description", content: "Come together in person. Discover Bright Haven Foundation's upcoming events." },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const upcoming: typeof events = [];
  const past: typeof events = [];
  const [featured, ...rest] = upcoming;

  return (
    <SiteLayout>
      <section className="bg-warm py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Come together"
            title="Upcoming events across the country"
            subtitle="Every event is an opportunity to meet organizers, meet neighbors, and give in person."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {featured && (
          <>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-highlight">Featured next</h2>
            <EventCard e={featured} featured />
          </>
        )}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((e) => <EventCard key={e.id} e={e} />)}
        </div>
      </section>

      <section className="bg-card py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-2 md:items-center lg:px-8">
          <img
            src="/images/unsplash-1511578314322-379afb476865-1200x800.jpg"
            alt="Community event"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-soft"
          />
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-highlight">Who we are</span>
            <h2 className="mt-3 text-3xl font-bold text-navy">Events that connect organizers and supporters</h2>
            <p className="mt-4 text-muted-foreground">
              Contact us for information about community events.
            </p>
            <Link to="/about" className="mt-6 inline-flex text-sm font-semibold text-highlight hover:underline">
              Learn more about us →
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-navy">Past events</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {past.map((e) => <EventCard key={e.id} e={e} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <CTABanner
          title="Ready to launch your own campaign?"
          subtitle="Share your story and contact us about starting a campaign."
        />
      </section>
    </SiteLayout>
  );
}
