import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { deliverFile } from "@/lib/file-delivery";
import { requestDownload } from "@/lib/shop.functions";

export const Route = createFileRoute("/_authenticated/library")({
  head: () => ({
    meta: [
      { title: "My Library — Bright Haven" },
      { name: "description", content: "The Bright Haven titles you own." },
      { property: "og:title", content: "My Library — Bright Haven" },
      { property: "og:description", content: "The Bright Haven titles you own." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Library,
});

function DownloadButtons({ sku, title }: { sku: string; title: string }) {
  const request = useServerFn(requestDownload);
  const download = useMutation({
    mutationFn: async (format: "pdf" | "epub") => {
      const result = await request({ data: { sku, format } });
      if (!result.ok) throw new Error(result.error);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Sign in again to download your books.");
      const response = await fetch(result.url, { headers: { Authorization: `Bearer ${session.access_token}` }, cache: "no-store" });
      if (!response.ok) throw new Error(await response.text());
      return { blob: await response.blob(), filename: `${sku.toLowerCase()}.${format}`, format };
    },
  });
  const error = download.error instanceof Error ? download.error.message : null;
  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex gap-2">
        {(["pdf", "epub"] as const).map((format) => (
          <Button
            key={format}
            type="button"
            variant="outline"
            disabled={download.isPending}
            aria-label={`Download ${title} as ${format.toUpperCase()}`}
            onClick={() => download.mutate(format)}
            className="shadow-none"
          >
            <Download /> {format.toUpperCase()}
          </Button>
        ))}
      </div>
      {download.data && (
        <Button type="button" onClick={() => { const f = download.data; if (f) void deliverFile(f.blob, f.filename); }} className="shadow-none">
          Save {download.data.format.toUpperCase()} file
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function Library() {
  const library = useQuery({
    queryKey: ["library"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("library_items")
        .select("sku,granted_at,revoked_at,products(title,slug,category),orders(order_number,status)")
        .is("revoked_at", null)
        .order("granted_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">My Library</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Your library</h1>

      {library.isPending ? (
        <p className="mt-6 text-muted-foreground">Opening your library…</p>
      ) : library.isError ? (
        <p role="alert" className="mt-6 text-destructive">
          We could not open your library. Please try again.
        </p>
      ) : library.data.length === 0 ? (
        <div className="mt-6 max-w-prose">
          <p className="text-lg text-muted-foreground">
            Your library is empty. Titles appear here, in PDF and EPUB, as soon as a payment is confirmed.
          </p>
          <Button asChild size="lg" className="mt-6 shadow-none">
            <Link to="/books">Browse books</Link>
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted-foreground">
            Each button makes a private link that works once and expires after a few minutes. If you are a consumer in
            the EU or the UK, starting to download a title may affect your 14-day right of withdrawal for that title only,
            and only where the law permits and its requirements are met. Titles you have not downloaded are not
            affected, links alone do not end that right, and other statutory rights remain.
          </p>
          <ul className="mt-6 divide-y border-y">
            {library.data.map((item) => {
              const title = item.products?.title ?? item.sku;
              return (
                <li key={item.sku} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="min-w-0">
                    {item.products ? (
                      <Link to="/books/$slug" params={{ slug: item.products.slug }} className="font-display text-xl hover:text-brand-ink">
                        {title}
                      </Link>
                    ) : (
                      <span className="font-display text-xl">{title}</span>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {item.products?.category ?? ""}
                      {item.orders?.order_number && (
                        <>
                          {" · "}
                          <Link to="/orders/$orderNumber" params={{ orderNumber: item.orders.order_number }} className="underline underline-offset-2">
                            {item.orders.order_number}
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                  <DownloadButtons sku={item.sku} title={title} />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
