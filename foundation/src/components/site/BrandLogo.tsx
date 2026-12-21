import { Link } from "@tanstack/react-router";
import { brand } from "@/config/brand";

type Variant = "full" | "short" | "icon" | "reverse";

/**
 * Bright Haven Foundation brand mark.
 * Horizontal lockup (heart + people symbol with wordmark) for normal spaces,
 * symbol-only for tight spaces such as mobile icons.
 */
export function BrandLogo({
  variant = "short",
  linkTo = "/",
  className = "",
}: {
  variant?: Variant;
  linkTo?: string | null;
  className?: string;
}) {
  const isReverse = variant === "reverse";
  const isIcon = variant === "icon";

  const content = isIcon ? (
    <LogoMark size={40} />
  ) : (
    <img
      src={isReverse ? "/logo-white.png" : "/logo.png"}
      alt={brand.name}
      width={1200}
      height={399}
      className={`w-auto max-w-full object-contain ${
        variant === "full" ? "h-12 sm:h-14" : "h-10 sm:h-12"
      }`}
      loading="eager"
      decoding="async"
    />
  );

  if (!linkTo) return <span className={`inline-flex items-center ${className}`}>{content}</span>;
  return (
    <Link to={linkTo} className={`inline-flex items-center ${className}`} aria-label={brand.name}>
      {content}
    </Link>
  );
}

/** Symbol only — favicon-sized spaces, mobile icons, avatars. */
export function LogoMark({ size = 40 }: { size?: number; reverse?: boolean }) {
  return (
    <img
      src="/favicon.png"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 object-contain"
    />
  );
}

export default BrandLogo;
