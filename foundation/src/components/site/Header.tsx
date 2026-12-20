import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, ChevronDown, Rocket } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetHeader,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";

import { cn } from "@/lib/utils";

const help = [
  { to: "/campaigns", label: "Campaigns" },
  { to: "/causes", label: "Causes" },
] as const;

const discover = [
  { to: "/most-loved", label: "Most Loved" },
  { to: "/events", label: "Events" },
  { to: "/blog", label: "Blog" },
] as const;

const company = [
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  const linkCls = (to: string) =>
    cn(
      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
      isActive(to)
        ? "text-highlight"
        : "text-navy hover:text-highlight",
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/85 backdrop-blur transition-[height,box-shadow,border-color] duration-300",
        scrolled
          ? "border-border shadow-soft"
          : "border-border/70",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-[height] duration-300 sm:px-6 lg:px-8",
          scrolled ? "h-14" : "h-16",
        )}
      >
        <div className="flex min-w-0 items-center gap-8">
          <BrandLogo variant="short" />


          <nav className="hidden items-center gap-1 md:flex">
            <DropdownMenu>
              <DropdownMenuTrigger className={linkCls("/campaigns") + " inline-flex items-center gap-1"}>
                How to help <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {help.map((i) => (
                  <DropdownMenuItem key={i.to} asChild>
                    <Link to={i.to}>{i.label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger className={linkCls("/most-loved") + " inline-flex items-center gap-1"}>
                Discover <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {discover.map((i) => (
                  <DropdownMenuItem key={i.to} asChild>
                    <Link to={i.to}>{i.label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/about" className={linkCls("/about")}>
              About
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden md:inline-flex" />
          <Button asChild size="sm" className="hidden sm:inline-flex">

            <Link to="/start/yourself">
              <Rocket className="mr-1.5 h-4 w-4" /> Start a Campaign
            </Link>
          </Button>
          <Button asChild size="sm" className="sm:hidden">
            <Link to="/start/yourself">
              <Rocket className="mr-1 h-4 w-4" /> Start
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle>
                  <BrandLogo variant="short" />
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-6 px-4">
                <MobileGroup label="How to help" items={help} onNav={() => setOpen(false)} />
                <MobileGroup label="Discover" items={discover} onNav={() => setOpen(false)} />
                <MobileGroup label="Company" items={company} onNav={() => setOpen(false)} />
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-highlight">
                    Language
                  </div>
                  <LanguageSwitcher />
                </div>

                <Button asChild className="mt-2">
                  <Link to="/start/yourself" onClick={() => setOpen(false)}>
                    <Rocket className="mr-2 h-4 w-4" /> Start a Campaign
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>

        </div>
      </div>
    </header>
  );
}

function MobileGroup({
  label,
  items,
  onNav,
}: {
  label: string;
  items: ReadonlyArray<{ to: string; label: string }>;
  onNav: () => void;
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-highlight">
        {label}
      </div>
      <div className="flex flex-col">
        {items.map((i) => (
          <Link
            key={i.to}
            to={i.to}
            onClick={onNav}
            className="rounded-md py-2 text-sm font-medium text-navy hover:text-highlight"
          >
            {i.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
