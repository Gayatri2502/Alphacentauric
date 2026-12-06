import Link from "next/link";
import { BookOpen, ChevronRight, FileText, LayoutDashboard, Workflow } from "lucide-react";

import { AddToCartButton } from "@/components/store/CartButtons";
import { LiquidImage } from "@/components/store/LiquidImage";
import { STORE_CATEGORIES, formatUsd, type Product, type StoreCategory } from "@/data/products";

const categoryIcon: Record<StoreCategory, typeof BookOpen> = {
  "website-template": LayoutDashboard,
  automation: Workflow,
  "crm-erp": LayoutDashboard,
  ebook: BookOpen,
  paperwork: FileText,
};

export function categoryLabel(category: StoreCategory) {
  return STORE_CATEGORIES.find((c) => c.id === category)?.label ?? category;
}

export function ProductCard({ product }: { product: Product }) {
  const Icon = categoryIcon[product.category];
  const portrait = product.category === "ebook";
  return (
    <article className="group relative flex w-full flex-col">
      <Link
        href={`/shop/${product.id}`}
        aria-label={`${product.title} details`}
        className="relative block overflow-hidden rounded-xl border border-border transition-colors group-hover:border-white/20"
      >
        {product.image ? (
          <LiquidImage
            src={product.image}
            alt=""
            fit={portrait ? "contain" : "cover"}
            className={portrait ? "aspect-[16/10] bg-secondary" : "aspect-[16/10] bg-surface"}
          />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-primary/15 via-surface to-surface">
            <Icon aria-hidden="true" className="size-12 text-primary" />
          </div>
        )}
        {product.demo ? (
          <span className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground/90 backdrop-blur">
            Preview
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="text-lg font-semibold leading-snug tracking-tight">
          <Link href={`/shop/${product.id}`} className="hover:text-primary">
            {product.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-[13px] text-muted-foreground">{categoryLabel(product.category)}</p>
        <p className="mt-2.5 line-clamp-2 text-[14px] leading-6 text-foreground/85">{product.summary}</p>
        {product.tags?.length ? <p className="mt-1.5 text-[13px] text-muted-foreground">{product.tags.join(" · ")}</p> : null}

        <p className="mt-auto pt-4 text-lg font-semibold">
          {formatUsd(product.priceUsd)} <span className="text-[13px] font-normal text-muted-foreground">one-time</span>
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href={`/shop/${product.id}`}
            className="inline-flex items-center justify-center gap-0.5 rounded-lg border border-border bg-secondary px-3 py-2.5 text-[13px] font-semibold text-foreground transition-colors hover:border-white/20 hover:bg-white/[0.06]"
          >
            Details <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
          <AddToCartButton product={product} className="py-2.5 text-[13px]" />
        </div>
      </div>
    </article>
  );
}
