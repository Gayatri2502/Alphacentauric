"use client";

import { Copy } from "lucide-react";

import { useCart, useToast } from "@/components/store/StoreProviders";

/** Shows a discount code, copies it, and remembers it so checkout links include it. */
export function OfferCode({ code, percentOff }: { code: string; percentOff: number }) {
  const toast = useToast();
  const { setCode } = useCart();

  async function copy() {
    setCode(code);
    try {
      await navigator.clipboard.writeText(code);
      toast({ tone: "success", title: `Code ${code} copied`, body: `${percentOff}% off is added to your Gumroad checkout links.` });
    } catch {
      toast({ tone: "info", title: `Your code is ${code}`, body: "It's added to your checkout links automatically." });
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="group flex w-full items-center justify-between gap-3 rounded-md border border-dashed border-primary/60 bg-primary/10 px-4 py-3 font-mono text-lg font-semibold tracking-widest text-primary transition-colors hover:bg-primary/15"
    >
      {code}
      <span className="flex items-center gap-1.5 font-sans text-xs font-medium tracking-normal text-foreground/80 group-hover:text-white">
        <Copy aria-hidden="true" className="size-3.5" /> Copy
      </span>
    </button>
  );
}
