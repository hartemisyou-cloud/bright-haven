import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductCover } from "@/components/store/Cover";
import type { CatalogProduct } from "@/lib/catalog";

const base: CatalogProduct = {
  sku: "RF-001",
  kind: "book",
  title: "The Indigo Ledger",
  slug: "the-indigo-ledger",
  category: "Mystery & Deduction",
  position: 1,
  priceCents: 2000,
  salesEnabled: false,
  subtitle: null,
  synopsis: null,
  frontUrl: null,
  backUrl: null,
  memberSkus: [],
};

describe("covers", () => {
  it("draws a typographic cover when the catalogue has no artwork", () => {
    const { container } = render(<ProductCover product={base} all={[base]} />);
    expect(screen.getByRole("img", { name: "The Indigo Ledger, front cover" })).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
  });

  it("uses the real artwork, uncropped, when the catalogue has it", () => {
    const withArt = { ...base, frontUrl: "/api/public/covers/RF-001/front?v=abc" };
    const { container } = render(<ProductCover product={withArt} all={[withArt]} />);
    const img = container.querySelector("img");
    expect(img?.getAttribute("src")).toBe("/api/public/covers/RF-001/front?v=abc");
    expect(img?.className).toContain("object-contain");
  });
});
