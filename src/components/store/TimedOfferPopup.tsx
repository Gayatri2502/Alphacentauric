"use client";

import { useCallback, useEffect, useState } from "react";

import { formatCountdown, markSeen, Modal, popupSlotFree, seenWithin, takePopupSlot, useCountdown } from "@/components/store/Modal";
import { OfferCode } from "@/components/store/OfferCode";
import { offerIsLive, storeConfig } from "@/config/store";

const SEEN_KEY = "ac-timed-offer-seen";

/**
 * Limited-time offer popup. The timer counts down to the real end date in
 * storeConfig.offer.endsAt; it never resets per visitor (fake countdowns are
 * a "false urgency" dark pattern regulators act on).
 */
export function TimedOfferPopup() {
  const settings = storeConfig.timedOffer;
  const { offer } = storeConfig;
  const countdown = useCountdown(offer.endsAt);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!settings.enabled || !offerIsLive() || seenWithin(SEEN_KEY, 3)) return;

    const show = () => {
      if (!popupSlotFree()) return;
      takePopupSlot("timed-offer");
      markSeen(SEEN_KEY);
      setOpen(true);
    };

    if (settings.trigger === "immediate") {
      const timer = window.setTimeout(show, 600);
      return () => window.clearTimeout(timer);
    }
    if (settings.trigger === "delay") {
      const timer = window.setTimeout(show, settings.delaySeconds * 1000);
      return () => window.clearTimeout(timer);
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && (window.scrollY / max) * 100 >= settings.scrollPercent) {
        window.removeEventListener("scroll", onScroll);
        show();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [settings]);

  const close = useCallback(() => setOpen(false), []);
  if (countdown === null) return null;

  const parts = countdown
    ? [
        { label: "Days", value: countdown.days },
        { label: "Hours", value: countdown.hours },
        { label: "Min", value: countdown.minutes },
        { label: "Sec", value: countdown.seconds },
      ]
    : [];

  return (
    <Modal open={open} onClose={close} labelledBy="timed-offer-title">
      <div className="p-6 sm:p-7">
        <p className="mono-label text-[11px] text-primary">{offer.percentOff}% off · limited time</p>
        <h2 id="timed-offer-title" className="mt-2 pr-6 text-2xl font-semibold leading-tight tracking-tight">
          {settings.headline}
        </h2>
        <p className="mt-2 text-sm text-foreground/80">{settings.subtext.replace("{code}", offer.code)}</p>

        <div className="mt-5 grid grid-cols-4 gap-2" aria-label={countdown ? `Ends in ${formatCountdown(countdown)}` : undefined}>
          {parts.map((part) => (
            <div key={part.label} className="rounded-md border border-border bg-white/[0.03] py-2.5 text-center">
              <p className="font-mono text-2xl font-semibold tabular-nums">{String(part.value).padStart(2, "0")}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{part.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <OfferCode code={offer.code} percentOff={offer.percentOff} />
        </div>
        <a
          href={settings.ctaHref}
          onClick={close}
          className="mt-3 block w-full rounded-md bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          {settings.ctaText}
        </a>
      </div>
    </Modal>
  );
}
