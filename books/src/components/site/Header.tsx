import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Wordmark } from "@/components/brand/Logo";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { supabase } from "@/integrations/supabase/client";
import type { Subject } from "@/lib/catalog";

function SearchForm({ id, onDone }: { id: string; onDone?: () => void }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    void navigate({ to: "/books", search: { q: value.trim() } });
    onDone?.();
  }
  return (
    <form role="search" onSubmit={submit} className="flex w-full items-center gap-2 border-b border-input">
      <label htmlFor={id} className="sr-only">
        Search titles
      </label>
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search titles"
        className="h-9 w-full min-w-0 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
      />
    </form>
  );
}

const navLink =
  "whitespace-nowrap py-2 text-sm text-foreground/80 underline-offset-8 decoration-brand decoration-2 hover:text-foreground hover:underline data-[status=active]:text-foreground";

export function Header({ subjects }: { subjects: Subject[] }) {
  const { user } = useAuth();
  const cart = useCart();
  // Only decides whether to show the link; the admin area and its data check the role on the server.
  const roles = useQuery({
    queryKey: ["roles", user?.id ?? null],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role");
      if (error) throw error;
      return data.map((r) => r.role);
    },
  });
  const isAdmin = Boolean(user) && (roles.data ?? []).includes("admin");
  const [menuOpen, setMenuOpen] = useState(false);
  const count = cart.skus.length;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
      <div className="mx-auto grid h-14 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6">
        <div className="flex items-center">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              className="-ml-2 inline-flex size-10 items-center justify-center lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="left" className="w-80 max-w-[85vw] bg-background">
              <SheetHeader>
                <SheetTitle className="font-display text-xl">Browse</SheetTitle>
              </SheetHeader>
              <div className="px-4">
                <SearchForm id="search-mobile" onDone={() => setMenuOpen(false)} />
                <nav aria-label="Subjects and collections" className="mt-6 flex flex-col">
                  <Link to="/books" onClick={() => setMenuOpen(false)} className="border-b py-3 font-display text-lg">
                    All books
                  </Link>
                  {subjects.filter((s) => s.visible !== false).map((s) => (
                    <Link
                      key={s.key}
                      to="/books"
                      search={{ subject: [s.key] }}
                      onClick={() => setMenuOpen(false)}
                      className="border-b py-3 font-display text-lg"
                    >
                      {s.label}
                    </Link>
                  ))}
                  <Link to="/collections" onClick={() => setMenuOpen(false)} className="border-b py-3 font-display text-lg">
                    Collections
                  </Link>
                  <Link to="/library" onClick={() => setMenuOpen(false)} className="py-3 font-display text-lg">
                    My Library
                  </Link>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
          <div className="hidden w-56 lg:block">
            <SearchForm id="search-desktop" />
          </div>
        </div>

        <Link to="/" aria-label="Bright Haven, home" className="justify-self-center">
          <Wordmark />
        </Link>

        <div className="flex items-center justify-end gap-1 sm:gap-3">
          {isAdmin && (
            <Link to="/admin" className="hidden h-10 items-center px-2 text-sm hover:text-brand-ink sm:inline-flex">
              Admin
            </Link>
          )}
          <Link
            to={user ? "/account" : "/auth"}
            className="inline-flex h-10 items-center gap-2 px-2 text-sm hover:text-brand-ink"
          >
            <UserRound className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">{user ? "My Account" : "Sign in"}</span>
            <span className="sr-only sm:hidden">{user ? "My Account" : "Sign in"}</span>
          </Link>
          <Link
            to="/cart"
            aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
            className="relative inline-flex h-10 items-center gap-2 px-2 text-sm hover:text-brand-ink"
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              data-testid="bag-count"
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-brand-foreground tabular-nums"
            >
              {count}
            </span>
          </Link>
        </div>
      </div>

      <nav
        aria-label="Subjects and collections"
        className="mx-auto hidden max-w-7xl items-center justify-center gap-x-5 overflow-x-auto px-6 lg:flex"
      >
        <Link to="/books" activeOptions={{ exact: true, includeSearch: true }} className={navLink}>
          All books
        </Link>
        {subjects.filter((s) => s.visible !== false).map((s) => (
          <Link key={s.key} to="/books" search={{ subject: [s.key] }} activeOptions={{ exact: true, includeSearch: true }} className={navLink}>
            {s.label}
          </Link>
        ))}
        <Link to="/collections" className={navLink}>
          Collections
        </Link>
      </nav>
    </header>
  );
}
