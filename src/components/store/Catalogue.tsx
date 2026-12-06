"use client";

import { useMemo, useState } from "react";
import { Clock3, LayoutGrid, PackageCheck, Search, Sparkles } from "lucide-react";

import { ProductCard } from "@/components/store/ProductCard";
import { STORE_CATEGORIES, checkoutUrl, products, type Product, type StoreCategory } from "@/data/products";
import { cn } from "@/lib/utils";

const COLLECTIONS = [
  { id: "featured", label: "Featured", icon: Sparkles, blurb: "Our pick of the catalogue.", test: (p: Product) => Boolean(p.featured) },
  { id: "available", label: "Available now", icon: PackageCheck, blurb: "Pay once on Gumroad and download today.", test: (p: Product) => Boolean(checkoutUrl(p)) },
  { id: "soon", label: "Coming soon", icon: Clock3, blurb: "In development. Ask us if you need one sooner.", test: (p: Product) => !checkoutUrl(p) },
] as const;
type CollectionId = (typeof COLLECTIONS)[number]["id"] | "all";

const PRICE_BANDS = [
  { id: "any", label: "Any price", test: () => true },
  { id: "under-50", label: "Under $50", test: (p: Product) => p.priceUsd < 50 },
  { id: "50-500", label: "$50 – $500", test: (p: Product) => p.priceUsd >= 50 && p.priceUsd <= 500 },
  { id: "500-plus", label: "$500+", test: (p: Product) => p.priceUsd > 500 },
] as const;
type PriceId = (typeof PRICE_BANDS)[number]["id"];

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "az", label: "A–Z" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

function SideButton({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: React.ReactNode; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13.5px] transition-colors lg:w-full lg:whitespace-normal",
        active
          ? "bg-primary/10 font-semibold text-foreground shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.28)]"
          : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2.5">{children}</span>
      <span
        className={cn(
          "min-w-6 rounded-md px-1.5 py-0.5 text-center text-[11px] tabular-nums",
          active ? "bg-primary text-primary-foreground" : "bg-white/[0.05] text-muted-foreground",
        )}
      >
        {count}
      </span>
    </button>
  );
}

export function Catalogue() {
  const [collection, setCollection] = useState<CollectionId>("all");
  const [category, setCategory] = useState<StoreCategory | "all">("all");
  const [price, setPrice] = useState<PriceId>("any");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortId>("featured");

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) map.set(p.category, (map.get(p.category) ?? 0) + 1);
    return map;
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const inCollection = COLLECTIONS.find((c) => c.id === collection)?.test ?? (() => true);
    const inPrice = PRICE_BANDS.find((b) => b.id === price)?.test ?? (() => true);
    const order = STORE_CATEGORIES.map((c) => c.id as string);
    return products
      .filter(
        (p) =>
          inCollection(p) &&
          inPrice(p) &&
          (category === "all" || p.category === category) &&
          (!q || [p.title, p.summary, ...(p.tags ?? [])].join(" ").toLowerCase().includes(q)),
      )
      .sort((a, b) => {
        if (sort === "price-asc") return a.priceUsd - b.priceUsd;
        if (sort === "price-desc") return b.priceUsd - a.priceUsd;
        if (sort === "az") return a.title.localeCompare(b.title);
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || order.indexOf(a.category) - order.indexOf(b.category);
      });
  }, [collection, category, price, query, sort]);

  const active = COLLECTIONS.find((c) => c.id === collection);
  const heading = category !== "all" ? STORE_CATEGORIES.find((c) => c.id === category)?.label : active?.label ?? "All products";
  const blurb = category === "all" ? active?.blurb : undefined;

  const reset = () => {
    setCollection("all");
    setCategory("all");
    setPrice("any");
    setQuery("");
  };

  const pill =
    "h-10 rounded-lg border border-border bg-secondary px-3.5 text-[13px] font-medium text-foreground focus:border-primary focus:outline-none";

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside aria-label="Catalogue filters" className="min-w-0 lg:sticky lg:top-16 lg:self-start">
        <div className="flex items-center justify-between px-3">
          <p className="text-sm font-semibold">Catalogue</p>
          <p className="text-xs tabular-nums text-muted-foreground">{products.length}</p>
        </div>

        <p className="mt-5 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Collections</p>
        <div className="-mx-1 mt-2 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
          {COLLECTIONS.map(({ id, label, icon: Icon, test }) => (
            <SideButton
              key={id}
              active={collection === id}
              count={products.filter(test).length}
              onClick={() => setCollection(collection === id ? "all" : id)}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {label}
            </SideButton>
          ))}
        </div>

        <div className="my-4 hidden border-t border-border lg:block" />

        <p className="mt-4 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground lg:mt-0">Categories</p>
        <div className="-mx-1 mt-2 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
          {STORE_CATEGORIES.filter((c) => categoryCounts.get(c.id)).map((c) => (
            <SideButton
              key={c.id}
              active={category === c.id}
              count={categoryCounts.get(c.id) ?? 0}
              onClick={() => setCategory(category === c.id ? "all" : c.id)}
            >
              {c.label}
            </SideButton>
          ))}
        </div>

        <button
          type="button"
          onClick={reset}
          className="mt-4 hidden w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] text-muted-foreground hover:text-foreground lg:flex"
        >
          <LayoutGrid aria-hidden="true" className="size-4" /> All products
        </button>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-2xl font-semibold tracking-tight">{heading}</h3>
          <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
            {visible.length} of {products.length} products
          </p>
        </div>
        {blurb ? <p className="mt-1 text-[13px] text-muted-foreground">{blurb}</p> : null}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <label className="relative min-w-[12rem] flex-1 sm:max-w-xs">
            <span className="sr-only">Search products</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              className={cn(pill, "w-full pl-10 placeholder:text-muted-foreground")}
            />
          </label>
          <label>
            <span className="sr-only">Price</span>
            <select value={price} onChange={(e) => setPrice(e.target.value as PriceId)} className={pill}>
              {PRICE_BANDS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <label className="sm:ml-auto">
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className={pill}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {visible.length > 0 ? (
          <ul className="mt-6 grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((product) => (
              <li key={product.id} className="flex">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            Nothing matches these filters.{" "}
            <button type="button" onClick={reset} className="font-medium text-primary hover:underline">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
