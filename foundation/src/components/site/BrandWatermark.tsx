/**
 * Decorative watermark using the Bright Haven Foundation brand mark.
 * Renders as an absolutely-positioned image; parent must be `relative overflow-hidden`.
 */
export function BrandWatermark({
  className = "",
  tone = "light",
  size = 520,
}: {
  className?: string;
  tone?: "light" | "dark";
  size?: number;
}) {
  return (
    <img
      aria-hidden="true"
      alt=""
      src={tone === "dark" ? "/brand-mark-white.png" : "/brand-mark.png"}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      style={{ width: size, height: size, opacity: tone === "dark" ? 0.12 : 0.1 }}
      className={`pointer-events-none max-w-none select-none object-contain ${className}`}
    />
  );
}

export default BrandWatermark;
