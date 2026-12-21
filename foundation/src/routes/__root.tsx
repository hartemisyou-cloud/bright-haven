import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { brand } from "@/config/brand";
import { Toaster } from "@/components/ui/sonner";
import { META_PIXEL_ID, trackMetaPageView } from "@/lib/meta-pixel";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { purgeStaleClientCaches } from "@/lib/cache-buster";
import { captureAttribution } from "@/lib/attribution";




function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-warm px-4 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary-soft">
          <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
            <path
              d="M32 56 C 10 42, 4 28, 4 19 C 4 10, 11 4, 18 4 C 24 4, 29 7, 32 12 C 35 7, 40 4, 46 4 C 53 4, 60 10, 60 19 C 60 28, 54 42, 32 56 Z"
              fill="none"
              stroke="var(--navy)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path
              d="M32 46 C 17 36, 13 27, 13 20.5 C 13 14.5, 17.5 11, 22 11 C 26 11, 30 13.5, 32 17 C 34 13.5, 38 11, 42 11 C 46.5 11, 51 14.5, 51 20.5 C 51 27, 47 36, 32 46 Z"
              fill="var(--primary)"
            />
          </svg>
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-highlight">404</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-navy sm:text-4xl">
          This page is gone — but they still need you.
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The link may be broken, but somewhere a family is still waiting. Come save someone instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-primary/90"
          >
            Take me home
          </Link>
          <Link
            to="/campaigns"
            className="inline-flex items-center justify-center rounded-full border border-navy px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
          >
            Find someone to save
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "referrer", content: "no-referrer" },
      { name: "author", content: "Bright Haven Foundation" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: brand.name },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Bright Haven Foundation — Fund what matters. Together." },
      { property: "og:title", content: "Bright Haven Foundation — Fund what matters. Together." },
      { name: "twitter:title", content: "Bright Haven Foundation — Fund what matters. Together." },
      { name: "description", content: "A fundraising platform sharing campaign stories for people, causes, and communities seeking support." },
      { property: "og:description", content: "A fundraising platform sharing campaign stories for people, causes, and communities seeking support." },
      { name: "twitter:description", content: "A fundraising platform sharing campaign stories for people, causes, and communities seeking support." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Instrument+Sans:wght@400;500;600;700&display=swap",
      },
    ],
    scripts: [
      {
        // Idempotent: the loader guard (if(f.fbq)return) only stops a second
        // library load; the per-pixel flag stops a second fbq('init') when this
        // head script is re-executed (hydration / client head re-render).
        children: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');(function(w){var k=w.__huFbqInit||(w.__huFbqInit={});if(k['${META_PIXEL_ID}'])return;k['${META_PIXEL_ID}']=1;w.fbq('init','${META_PIXEL_ID}');})(window);`,
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "NGO",
          name: brand.name,
          url: brand.domain,
          logo: `${brand.domain}/favicon.png`,
          description:
            "A fundraising platform sharing campaign stories for people, causes, and communities seeking support.",
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt=""
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.searchStr });

  // One PageView per client-side navigation (SPA-safe).
  useEffect(() => {
    trackMetaPageView();
  }, [pathname, search]);

  // Attribution capture (URL params override stored values) on every page load / navigation.
  useEffect(() => {
    captureAttribution();
  }, [pathname, search]);

  // Drop legacy Service Worker / CacheStorage / stale translation caches once.
  useEffect(() => {
    void purgeStaleClientCaches();
  }, []);




  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <Toaster />
      </LanguageProvider>
    </QueryClientProvider>
  );

}

