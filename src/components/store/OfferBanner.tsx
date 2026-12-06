"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

import { formatCountdown, useCountdown } from "@/components/store/Modal";
import { offerIsLive, storeConfig } from "@/config/store";
import { productById } from "@/data/products";

const DISMISS_KEY = "ac-banner-dismissed";

/** Sticky offer bar at the top of the shop. Settings: storeConfig.banner + storeConfig.offer. */
export function OfferBanner() {
  const { banner, offer } = storeConfig;
  const pathname = usePathname();
  const countdown = useCountdown(offer.endsAt);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      // ignore
    }
    setHidden(dismissed || !offerIsLive());
  }, []);

  if (!banner.enabled || hidden || countdown === null) return null;

  if (banner.onlyCategories.length > 0) {
    const productId = pathname.split("/")[2];
    const product = productId ? productById(productId) : undefined;
    if (!product || !banner.onlyCategories.includes(product.category)) return null;
  }

  const message = banner.message
    .replace("{percent}", String(offer.percentOff))
    .replace("{code}", offer.code);

  return (
    <div
      className="sticky top-0 z-40 border-b border-black/10"
      style={{ background: banner.background, color: banner.text }}
    >
      <div className="container-custom flex min-h-10 items-center justify-center gap-x-4 gap-y-1 py-2 pr-10 text-center text-[13px] font-medium sm:text-sm">
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>{message}</span>
          {banner.showCountdown && countdown ? (
            <span className="rounded bg-black/10 px-2 py-0.5 font-mono text-xs tabular-nums" aria-label="Time left">
              Ends in {formatCountdown(countdown)}
            </span>
          ) : null}
          {banner.ctaText ? (
            <a href={banner.ctaHref} className="font-semibold underline underline-offset-4 hover:no-underline">
              {banner.ctaText}
            </a>
          ) : null}
        </p>
        <button
          type="button"
          aria-label="Hide offer banner"
          onClick={() => {
            setHidden(true);
            try {
              window.sessionStorage.setItem(DISMISS_KEY, "1");
            } catch {
              // ignore
            }
          }}
          className="absolute right-3 rounded p-1 opacity-70 hover:bg-black/10 hover:opacity-100"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}
