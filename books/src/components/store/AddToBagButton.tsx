import { Check, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import type { CatalogProduct } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function AddToBagButton({
  product,
  size = "sm",
  className,
}: {
  product: CatalogProduct;
  size?: "sm" | "lg";
  className?: string;
}) {
  const cart = useCart();
  const inBag = cart.has(product.sku);
  return (
    <Button
      type="button"
      size={size}
      variant={inBag ? "outline" : "default"}
      aria-pressed={inBag}
      aria-label={inBag ? `Remove ${product.title} from bag` : `Add ${product.title} to bag`}
      onClick={() => (inBag ? cart.remove(product.sku) : cart.add(product.sku))}
      className={cn("shadow-none", className)}
    >
      {inBag ? <Check /> : <ShoppingBag />}
      {inBag ? "In bag" : "Add to bag"}
    </Button>
  );
}

export function SaleStatus({ product, className }: { product: CatalogProduct; className?: string }) {
  return product.salesEnabled ? (
    <span className={cn("kicker text-ink-soft", className)}>Available</span>
  ) : (
    <span className={cn("kicker text-brand-ink", className)}>Preview</span>
  );
}
