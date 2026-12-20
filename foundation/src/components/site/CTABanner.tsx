import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function CTABanner({
  title,
  subtitle,
  buttonLabel = "Start a Campaign",
  to = "/start/yourself",
}: {
  title: string;
  subtitle?: string;
  buttonLabel?: string;
  to?: "/start/yourself" | "/contact" | "/campaigns";
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-sunrise px-6 py-14 text-center text-white shadow-lift sm:px-12">
      <h2 className="text-3xl font-bold text-white sm:text-4xl">{title}</h2>
      {subtitle && (
        <p className="mx-auto mt-3 max-w-2xl text-base text-white/90 sm:text-lg">
          {subtitle}
        </p>
      )}
      <Button asChild size="lg" className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90">
        <Link to={to}>{buttonLabel}</Link>
      </Button>
    </section>
  );
}
