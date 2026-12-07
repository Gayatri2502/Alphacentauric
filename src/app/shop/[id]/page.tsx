import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";

import { AddToCartButton, BuyNowButton } from "@/components/store/CartButtons";
import { LiquidImage } from "@/components/store/LiquidImage";
import { ProductCard, categoryLabel } from "@/components/store/ProductCard";
import { formatUsd, productById, products } from "@/data/products";

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const product = productById((await params).id);
  if (!product) return {};
  return {
    ...pageMetadata({
      title: product.title,
      description: product.summary,
      path: `/shop/${product.id}`,
      image: product.image,
    }),
    ...(product.demo ? { robots: { index: false } } : {}),
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const product = productById((await params).id);
  if (!product) notFound();

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);

  return (
    <div className="container-custom pb-24 pt-8">
      <Link href="/shop#catalogue" className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-white">
        <ArrowLeft aria-hidden="true" className="size-4" /> All products
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="group self-start overflow-hidden rounded-xl border border-border">
          {product.image ? (
            <LiquidImage
              src={product.image}
              alt={`${product.title} preview`}
              fit={product.category === "ebook" ? "contain" : "cover"}
              className="aspect-[4/3] bg-surface"
            />
          ) : (
            <div className="aspect-[4/3] bg-gradient-to-br from-primary/20 to-transparent" />
          )}
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{categoryLabel(product.category)}</p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight">{product.title}</h1>
          {product.demo ? (
            <p className="mt-3 rounded-md border border-border bg-white/[0.03] px-3 py-2 text-xs text-muted-foreground">
              Preview listing: this product is in development and not for sale yet.
            </p>
          ) : null}
          <p className="mt-3 text-[15px] leading-7 text-foreground/80">{product.description ?? product.summary}</p>

          <p className="mt-6 text-2xl font-semibold">
            {formatUsd(product.priceUsd)} <span className="text-sm font-normal text-muted-foreground">one-time</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <AddToCartButton product={product} className="px-4 py-2.5 text-sm" />
            <BuyNowButton product={product} className="px-4 py-2.5 text-sm" />
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-3.5 text-primary" /> Secure checkout by Gumroad · instant download
          </p>

          <h2 className="mt-8 text-sm font-semibold">What&apos;s included</h2>
          <ul className="mt-3 space-y-2 text-sm text-foreground/80">
            {product.includes.map((item) => (
              <li key={item} className="flex gap-2">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ul>
          {product.tags?.length ? (
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <li key={tag} className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground">
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-8 text-[13px] text-muted-foreground">
            Need changes? <Link href="/shop#custom" className="text-primary hover:underline">Ask for a custom build</Link>.
          </p>
        </div>
      </div>

      {related.length ? (
        <section aria-labelledby="related-title" className="mt-16">
          <h2 id="related-title" className="text-xl font-semibold">
            More in {categoryLabel(product.category)}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
