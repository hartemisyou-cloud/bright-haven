import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { brand } from "@/config/brand";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CategoryPill } from "@/components/site/CategoryPill";
import { BlogCard } from "@/components/site/BlogCard";
import { CTABanner } from "@/components/site/CTABanner";
import { Button } from "@/components/ui/button";
import { blogPosts } from "@/data/mockData";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const p = blogPosts.find((x) => x.slug === params.slug);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    links: loaderData ? [{ rel: "canonical", href: `${brand.domain}/blog/${loaderData.slug}` }] : [],
    meta: loaderData
      ? [
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
          { title: `${loaderData.title} — Bright Haven Foundation Blog` },
          { name: "description", content: loaderData.excerpt },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.excerpt },
          { property: "og:url", content: `${brand.domain}/blog/${loaderData.slug}` },
          { property: "og:image", content: `${brand.domain}${loaderData.image}` },
          { name: "twitter:image", content: `${brand.domain}${loaderData.image}` },
        ]
      : [{ title: "Post not found" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-xl p-20 text-center">
        <h1 className="text-2xl font-bold text-navy">Post not found</h1>
        <Button asChild className="mt-6"><Link to="/blog">Back to blog</Link></Button>
      </div>
    </SiteLayout>
  ),
  errorComponent: ({ reset }) => (
    <SiteLayout>
      <div className="mx-auto max-w-xl p-20 text-center">
        <h1 className="text-2xl font-bold text-navy">Something went wrong</h1>
        <Button className="mt-6" onClick={reset}>Try again</Button>
      </div>
    </SiteLayout>
  ),
  component: PostPage,
});

function PostPage() {
  const p = Route.useLoaderData();
  const related = blogPosts.filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <CategoryPill label={p.category} />
        <h1 className="mt-4 text-4xl font-bold text-navy sm:text-5xl">{p.title}</h1>
        <div className="mt-3 text-sm text-muted-foreground">
          By {p.author} · {new Date(p.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {p.readTime} read
        </div>
        <img src={p.image} alt={p.title} className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover shadow-soft" />
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-foreground">
          {p.body.map((para: string, i: number) => (<p key={i}>{para}</p>))}
        </div>
      </article>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-navy">Related posts</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => <BlogCard key={r.id} p={r} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <CTABanner
          title="Inspired to start a campaign?"
          subtitle="Every fundraiser starts with a single story."
        />
      </section>
    </SiteLayout>
  );
}
