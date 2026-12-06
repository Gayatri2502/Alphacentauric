"use client";

import Script from "next/script";
import { ShoppingBag } from "lucide-react";

import { isGumroadUrl, type Product } from "@/data/products";
import { cn } from "@/lib/utils";

/**
 * Buy button for a Gumroad product.
 *
 * gumroad.js (Gumroad's official embed script) opens checkout in an overlay
 * on top of our page. If the script is blocked or slow, the plain link still
 * opens the Gumroad product page, so checkout never depends on our JS.
 * Next.js loads a <Script> with the same id only once per page.
 */
export function BuyButton({ product, className }: { product: Product; className?: string }) {
  const live = isGumroadUrl(product.gumroadUrl);

  if (!live) {
    return (
      <span
        aria-disabled="true"
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-400",
          className,
        )}
      >
        Coming soon
      </span>
    );
  }

  return (
    <>
      <Script id="gumroad-js" src="https://gumroad.com/js/gumroad.js" strategy="lazyOnload" />
      <a
        href={product.gumroadUrl}
        data-product-id={product.id}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90",
          className,
        )}
      >
        <ShoppingBag aria-hidden="true" className="size-4" />
        Buy · ${product.priceUsd}
      </a>
    </>
  );
}

export default BuyButton;
