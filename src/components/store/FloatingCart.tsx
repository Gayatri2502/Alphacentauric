"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ShoppingBag, Trash2, X } from "lucide-react";

import { useCart } from "@/components/store/StoreProviders";
import { storeConfig } from "@/config/store";
import { checkoutUrl, formatUsd } from "@/data/products";
import { cn } from "@/lib/utils";

/**
 * Floating cart button + mini cart. Settings: storeConfig.floatingCart.
 *
 * Checkout honesty note: Gumroad (our payment provider) takes one product per
 * checkout link from an outside site, so the mini cart opens each product's
 * Gumroad checkout in a new tab and ticks it off. Bundles are the way to sell
 * several items in one payment.
 */
export function FloatingCart() {
  const settings = storeConfig.floatingCart;
  const cart = useCart();
  const [animate, setAnimate] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const firstTick = useRef(cart.addedTick);

  useEffect(() => {
    if (cart.addedTick === firstTick.current || settings.addAnimation === "none") return;
    setAnimate(true);
    const timer = window.setTimeout(() => setAnimate(false), 700);
    return () => window.clearTimeout(timer);
  }, [cart.addedTick, settings.addAnimation]);

  useEffect(() => {
    if (!cart.open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && cart.setOpen(false);
    const onClick = (event: MouseEvent) => {
      if (panel.current && !panel.current.contains(event.target as Node)) cart.setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [cart]);

  if (!settings.enabled) return null;

  const count = cart.items.length;
  const left = settings.position === "bottom-left";
  const pending = cart.items.filter((item) => !cart.opened.includes(item.id) && checkoutUrl(item));
  const next = pending[0];

  return (
    <div
      ref={panel}
      className={cn(
        "z-[60] bottom-5",
        settings.positioning === "fixed" ? "fixed" : "absolute",
        left ? "left-5" : "right-5",
        settings.mobile === "hidden" && "hidden sm:block",
      )}
    >
      {cart.open && settings.miniCart ? (
        <div
          role="dialog"
          aria-label="Cart"
          className={cn(
            "store-pop absolute bottom-16 w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-2xl shadow-black/60",
            left ? "left-0" : "right-0",
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">
              Cart <span className="text-muted-foreground">· {count} {count === 1 ? "item" : "items"}</span>
            </p>
            <button type="button" onClick={() => cart.setOpen(false)} aria-label="Close cart" className="rounded p-1 text-muted-foreground hover:bg-white/10 hover:text-white">
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>

          {count === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">Your cart is empty.</p>
          ) : (
            <ul className="max-h-72 divide-y divide-white/5 overflow-y-auto">
              {cart.items.map((item) => {
                const url = checkoutUrl(item, cart.code);
                const done = cart.opened.includes(item.id);
                return (
                  <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{formatUsd(item.priceUsd)}</p>
                    </div>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener"
                        onClick={() => cart.markOpened(item.id)}
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold",
                          done ? "text-muted-foreground hover:text-white" : "bg-white/10 text-white hover:bg-white/15",
                        )}
                      >
                        {done ? <Check aria-hidden="true" className="size-3.5 text-primary" /> : null}
                        {done ? "Opened" : "Pay"}
                        {!done ? <ArrowUpRight aria-hidden="true" className="size-3.5" /> : null}
                      </a>
                    ) : (
                      <span className="shrink-0 text-xs text-muted-foreground">Not on sale yet</span>
                    )}
                    <button
                      type="button"
                      onClick={() => cart.remove(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="shrink-0 rounded p-1.5 text-muted-foreground hover:bg-white/10 hover:text-red-300"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {count > 0 ? (
            <div className="space-y-3 border-t border-border px-4 py-4">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-muted-foreground">Total</span>
                <span className="text-base font-semibold">{formatUsd(cart.totalUsd)}</span>
              </div>
              {cart.code ? (
                <p className="text-xs text-primary">Code {cart.code} is applied at Gumroad checkout.</p>
              ) : null}
              {next ? (
                <a
                  href={checkoutUrl(next, cart.code) ?? "#"}
                  target="_blank"
                  rel="noopener"
                  onClick={() => cart.markOpened(next.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {pending.length === 1 ? "Checkout" : `Checkout item 1 of ${pending.length}`}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={cart.clear}
                  className="w-full rounded-md border border-white/15 px-4 py-2.5 text-sm font-medium text-foreground/90 hover:bg-white/5"
                >
                  All done · clear cart
                </button>
              )}
              <p className="text-[11px] leading-4 text-muted-foreground">
                Secure checkout by Gumroad, which adds any sales tax or VAT. Each product opens in its own checkout tab.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => (settings.miniCart ? cart.setOpen(!cart.open) : (window.location.href = "/shop#catalogue"))}
        aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}, ${formatUsd(cart.totalUsd)}`}
        aria-expanded={cart.open}
        className={cn(
          "relative flex h-12 items-center gap-2.5 rounded-lg border border-border bg-card/95 px-3.5 text-sm font-semibold text-white shadow-xl shadow-black/50 backdrop-blur transition-colors hover:border-primary/50",
          animate && settings.addAnimation === "pulse" && "store-pulse",
          animate && settings.addAnimation === "shake" && "store-shake",
        )}
      >
        <ShoppingBag aria-hidden="true" className="size-5" />
        {settings.showTotal && count > 0 ? (
          <span className={cn("tabular-nums", settings.mobile !== "full" && "hidden sm:inline")}>{formatUsd(cart.totalUsd)}</span>
        ) : null}
        {count > 0 ? (
          <span
            className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full text-[11px] font-bold text-black"
            style={{ background: settings.badgeColor }}
          >
            {count}
          </span>
        ) : null}
      </button>
    </div>
  );
}
