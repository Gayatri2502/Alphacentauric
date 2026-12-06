import { ShoppingBag } from "lucide-react";

import { formatUsd, isGumroadUrl, type Product } from "@/data/products";
import { cn } from "@/lib/utils";

/**
 * Buy button for a Gumroad product: a plain link to the Gumroad product page,
 * where Gumroad handles payment, tax and the download email.
 *
 * We don't load Gumroad's overlay script (gumroad.js): the site's Content
 * Security Policy (next.config.mjs) allows scripts and frames only from our own
 * domain, and a plain link works without loosening it.
 */
export function BuyButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const live = isGumroadUrl(product.gumroadUrl);

  if (!live) {
    return (
      <span
        aria-disabled="true"
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md border border-white/15 px-4 py-2 text-sm text-zinc-400",
          className,
        )}
      >
        Coming soon
      </span>
    );
  }

  return (
    <a
      href={product.gumroadUrl}
      data-product-id={product.id}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90",
        className,
      )}
    >
      <ShoppingBag aria-hidden="true" className="size-4" />
      Buy · {formatUsd(product.priceUsd)}
    </a>
  );
}

export default BuyButton;
