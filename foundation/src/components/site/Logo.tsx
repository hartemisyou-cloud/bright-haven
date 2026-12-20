import { Link } from "@tanstack/react-router";
import { brand } from "@/config/brand";

export function Logo({ compact = false, tone = "light" }: { compact?: boolean; tone?: "light" | "dark" }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label={brand.name}>
      {compact ? (
        <img
          src="/favicon.png"
          alt={brand.name}
          width={36}
          height={36}
          className="h-9 w-9 object-contain"
        />
      ) : (
        <img
          src={tone === "dark" ? "/logo-white.png" : "/logo.png"}
          alt={brand.name}
          width={1200}
          height={399}
          className="h-10 w-auto object-contain sm:h-12"
        />
      )}
    </Link>
  );
}
