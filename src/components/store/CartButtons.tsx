"use client";

import { ArrowUpRight, Check, Plus } from "lucide-react";

import { useCart, useToast } from "@/components/store/StoreProviders";
import { checkoutUrl, formatUsd, type Product } from "@/data/products";
import { cn } from "@/lib/utils";

export function AddToCartButton({ product, compact, className }: { product: Product; compact?: boolean; className?: string }) {
  const cart = useCart();
  const toast = useToast();
  const inCart = cart.has(product.id);
  const forSale = Boolean(checkoutUrl(product));

  if (!forSale) {
    return (
      <span
        aria-disabled="true"
        className={cn("inline-flex items-center justify-center whitespace-nowrap rounded-md border border-border px-3 py-2 text-xs font-medium text-muted-foreground", className)}
      >
        {product.demo ? (compact ? "Preview" : "Preview only") : "Coming soon"}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (inCart) {
          cart.setOpen(true);
          return;
        }
        cart.add(product);
        toast({ tone: "success", title: "Added to cart", body: `${product.title} · ${formatUsd(product.priceUsd)}` });
      }}
      aria-label={inCart ? `${product.title} is in your cart. Open cart` : `Add ${product.title} to cart`}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors",
        inCart ? "border border-primary/40 text-primary hover:bg-primary/10" : "bg-primary text-primary-foreground hover:opacity-90",
        className,
      )}
    >
      {inCart ? <Check aria-hidden="true" className="size-3.5" /> : <Plus aria-hidden="true" className="size-3.5" />}
      {compact ? (inCart ? "In cart" : "Add") : inCart ? "In cart" : "Add to cart"}
    </button>
  );
}

/** Straight-to-Gumroad buy link that carries a claimed discount code. */
export function BuyNowButton({ product, className }: { product: Product; className?: string }) {
  const { code } = useCart();
  const url = checkoutUrl(product, code);
  if (!url) return null;
  return (
    <a
      href={url}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md border border-white/15 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/5",
        className,
      )}
    >
      Buy now <ArrowUpRight aria-hidden="true" className="size-3.5" />
    </a>
  );
}
