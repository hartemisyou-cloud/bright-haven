import type { ReactNode } from "react";

import { BrandMark } from "@/components/brand/Logo";
import { membersOf, toneFor, type CatalogProduct } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type Side = "front" | "back";

function skuNumber(sku: string): number {
  const n = Number.parseInt(sku.replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

// Six geometric motifs; with five subject palettes every fallback cover is different.
const MOTIFS: ReactNode[] = [
  <g key="ledger">
    <circle cx="128" cy="212" r="62" fill="var(--c-a)" />
    <rect x="0" y="196" width="118" height="10" fill="var(--c-b)" />
    <rect x="0" y="216" width="92" height="10" fill="var(--c-b)" />
    <rect x="0" y="236" width="66" height="10" fill="var(--c-b)" />
    <path d="M128 150v124" stroke="var(--c-bg)" strokeWidth="3" />
  </g>,
  <g key="queue">
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect
        key={i}
        x={14 + i * 26}
        y={270 - (58 + ((i * 37) % 64))}
        width="16"
        height={58 + ((i * 37) % 64)}
        fill={i === 4 ? "var(--c-a)" : "var(--c-b)"}
      />
    ))}
    <rect x="14" y="270" width="172" height="4" fill="var(--c-fg)" />
  </g>,
  <g key="board" transform="rotate(-12 100 215)">
    {[0, 1, 2, 3].flatMap((r) =>
      [0, 1, 2, 3].map((c) =>
        (r + c) % 2 === 0 ? (
          <rect
            key={`${r}-${c}`}
            x={40 + c * 32}
            y={150 + r * 32}
            width="32"
            height="32"
            fill={r === 1 && c === 3 ? "var(--c-a)" : "var(--c-b)"}
          />
        ) : null,
      ),
    )}
    <rect x="40" y="150" width="128" height="128" fill="none" stroke="var(--c-fg)" strokeWidth="2" />
  </g>,
  <g key="fold">
    <path d="M20 280 100 150l80 130z" fill="var(--c-b)" />
    <path d="M100 150 180 280H100z" fill="var(--c-a)" />
    <path d="M60 215h80l-40 65z" fill="var(--c-bg)" opacity="0.55" />
    <path d="M100 150v130" stroke="var(--c-fg)" strokeWidth="1.5" strokeDasharray="5 5" />
  </g>,
  <g key="arcs" fill="none" strokeWidth="13">
    <path d="M10 284a150 150 0 0 1 150-150" stroke="var(--c-b)" />
    <path d="M40 284a120 120 0 0 1 120-120" stroke="var(--c-a)" />
    <path d="M70 284a90 90 0 0 1 90-90" stroke="var(--c-b)" />
    <path d="M100 284a60 60 0 0 1 60-60" stroke="var(--c-fg)" />
    <circle cx="160" cy="284" r="9" fill="var(--c-a)" stroke="none" />
  </g>,
  <g key="labyrinth" fill="none" strokeWidth="7" strokeLinecap="square">
    <path d="M36 154h128v124H36V178h104v76H60v-52h56v28H84" stroke="var(--c-b)" />
    <path d="M36 154h128" stroke="var(--c-a)" />
    <rect x="80" y="226" width="8" height="8" fill="var(--c-a)" stroke="none" />
  </g>,
];

function FallbackCover({ product, side }: { product: CatalogProduct; side: Side }) {
  const n = skuNumber(product.sku);
  const motif = MOTIFS[(n + 5) % MOTIFS.length];
  const front = side === "front";
  return (
    <div
      role="img"
      aria-label={`${product.title}, ${front ? "front" : "back"} cover`}
      data-tone={toneFor(product.category)}
      className="@container relative size-full overflow-hidden bg-(--c-bg) text-(color:--c-fg)"
    >
      <svg
        viewBox="0 0 200 300"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
        className={cn("absolute inset-0 size-full", !front && "-scale-x-100 opacity-45")}
      >
        {motif}
      </svg>
      <div aria-hidden="true" className="absolute inset-0 flex flex-col p-[9cqw]">
        <span className="text-[4.2cqw] font-semibold tracking-[0.18em] uppercase opacity-80">
          {product.category}
        </span>
        {front ? (
          <span className="mt-[5cqw] font-display text-[12cqw] leading-[0.98] font-medium tracking-tight text-balance">
            {product.title}
          </span>
        ) : (
          <span className="mt-[5cqw] font-display text-[7cqw] leading-tight italic">
            {product.title}
          </span>
        )}
        <span className="mt-auto flex items-end justify-between text-[4cqw] font-semibold tracking-[0.16em] uppercase">
          <span>{product.sku}</span>
          <span className="opacity-80">{front ? "Bright Haven" : "PDF + EPUB"}</span>
        </span>
      </div>
    </div>
  );
}

/** One side of a book cover: the real artwork when the catalogue has it, else the fallback. */
export function CoverFace({
  product,
  side = "front",
  priority = false,
}: {
  product: CatalogProduct;
  side?: Side;
  priority?: boolean;
}) {
  const src = side === "front" ? product.frontUrl : product.backUrl;
  if (!src) return <FallbackCover product={product} side={side} />;
  return (
    <img
      src={src}
      alt={`${product.title}, ${side} cover`}
      width={800}
      height={1200}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      className="size-full object-contain"
    />
  );
}

/** Kit artwork: the member books' full covers, never cropped, in a 4:3 frame. */
export function KitCover({
  kit,
  all,
  className,
}: {
  kit: CatalogProduct;
  all: CatalogProduct[];
  className?: string;
}) {
  const members = membersOf(kit, all);
  // Four or more: two rows (2x2). Fewer: one row, side by side.
  const rows = members.length >= 4 ? [members.slice(0, 2), members.slice(2)] : [members];
  return (
    <div
      role="img"
      aria-label={`${kit.title}: ${members.map((m) => m.title).join(", ")}`}
      className={cn("flex aspect-[4/3] w-full flex-col gap-[3%] bg-paper-deep", rows.length > 1 ? "p-[5%]" : "px-[5%] py-[17%]", className)}
    >
      {rows.map((row, i) => (
        <div key={i} className="flex min-h-0 flex-1 items-center justify-center gap-[4%]">
          {row.map((m) => (
            <div key={m.sku} className="cover-shadow aspect-[2/3] h-full">
              <CoverFace product={m} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Card/gallery artwork for any product. */
export function ProductCover({
  product,
  all,
  side = "front",
  priority = false,
  className,
}: {
  product: CatalogProduct;
  all: CatalogProduct[];
  side?: Side;
  priority?: boolean;
  className?: string;
}) {
  if (product.kind === "kit") return <KitCover kit={product} all={all} {...(className ? { className } : {})} />;
  return (
    <div className={cn("cover-shadow aspect-[2/3] w-full", className)}>
      <CoverFace product={product} side={side} priority={priority} />
    </div>
  );
}
