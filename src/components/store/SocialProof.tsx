"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, X } from "lucide-react";

import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

interface RecentSale {
  product: string;
  country: string | null;
  at: string;
}

function ago(iso: string) {
  const minutes = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

/**
 * Corner notice of REAL recent Gumroad sales (product + country only, never a
 * buyer's name). Shows nothing when there are no sales. Off by default:
 * storeConfig.socialProof.enabled.
 */
export function SocialProof() {
  const settings = storeConfig.socialProof;
  const [sales, setSales] = useState<RecentSale[]>([]);
  const [index, setIndex] = useState(-1);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!settings.enabled) return;
    fetch("/api/shop/recent-sales")
      .then((r) => (r.ok ? r.json() : { sales: [] }))
      .then((data: { sales?: RecentSale[] }) => setSales(Array.isArray(data.sales) ? data.sales : []))
      .catch(() => setSales([]));
  }, [settings.enabled]);

  useEffect(() => {
    if (sales.length === 0 || closed) return;
    const first = window.setTimeout(() => setIndex(0), 6000);
    const cycle = window.setInterval(() => setIndex((i) => (i + 1) % sales.length), settings.intervalSeconds * 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(cycle);
    };
  }, [sales, closed, settings.intervalSeconds]);

  useEffect(() => {
    if (index < 0) return;
    const hide = window.setTimeout(() => setIndex(-1), 6000);
    return () => window.clearTimeout(hide);
  }, [index]);

  const sale = index >= 0 ? sales[index] : undefined;
  if (!settings.enabled || closed || !sale) return null;

  return (
    <div
      role="status"
      className={cn(
        "store-toast fixed bottom-5 z-[55] hidden w-72 items-start gap-3 rounded-lg border border-border bg-card/95 p-3.5 text-sm text-foreground shadow-2xl shadow-black/50 backdrop-blur sm:flex",
        settings.position === "bottom-left" ? "left-5" : "right-24",
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
        <ShoppingBag aria-hidden="true" className="size-4" />
      </span>
      <p className="min-w-0 flex-1 leading-5">
        Someone{sale.country ? ` in ${sale.country}` : ""} bought <span className="font-medium">{sale.product}</span>
        <span className="block text-xs text-muted-foreground">{ago(sale.at)} · verified Gumroad sale</span>
      </p>
      <button type="button" onClick={() => setClosed(true)} aria-label="Hide sales notices" className="-m-1 rounded p-1 text-muted-foreground hover:text-foreground/90">
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}
