"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

import { markSeen, Modal, popupSlotFree, seenWithin, takePopupSlot } from "@/components/store/Modal";
import { OfferCode } from "@/components/store/OfferCode";
import { useToast } from "@/components/store/StoreProviders";
import { storeConfig } from "@/config/store";

const SEEN_KEY = "ac-exit-seen";
const VARIANT_KEY = "ac-exit-variant";

function pickVariant() {
  const variants = storeConfig.exitIntent.variants;
  try {
    const saved = window.localStorage.getItem(VARIANT_KEY);
    const found = variants.find((v) => v.id === saved);
    if (found) return found;
    const chosen = variants[Math.floor(Math.random() * variants.length)];
    window.localStorage.setItem(VARIANT_KEY, chosen.id);
    return chosen;
  } catch {
    return variants[0];
  }
}

/**
 * Exit-intent discount popup. Desktop only: phones have no "mouse leaving the
 * tab" signal, and tricks like hijacking the back button hurt trust.
 * Settings: storeConfig.exitIntent.
 */
export function ExitIntentPopup() {
  const settings = storeConfig.exitIntent;
  const pathname = usePathname();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [variant, setVariant] = useState<(typeof settings.variants)[number]>(settings.variants[0]);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "revealed">(settings.collectEmail ? "idle" : "revealed");

  const excluded = settings.excludePaths.some((path) => pathname.startsWith(path));

  useEffect(() => {
    if (!settings.enabled || excluded) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (seenWithin(SEEN_KEY, settings.frequencyDays)) return;

    let armed = false;
    const arm = window.setTimeout(() => (armed = true), settings.armAfterSeconds * 1000);
    const onOut = (event: MouseEvent) => {
      if (!armed || event.relatedTarget || event.clientY > settings.sensitivity) return;
      if (!popupSlotFree()) return;
      takePopupSlot("exit-intent");
      markSeen(SEEN_KEY);
      setVariant(pickVariant());
      setOpen(true);
      document.removeEventListener("mouseout", onOut);
    };
    document.addEventListener("mouseout", onOut);
    return () => {
      window.clearTimeout(arm);
      document.removeEventListener("mouseout", onOut);
    };
  }, [settings, excluded]);

  const close = useCallback(() => setOpen(false), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      toast({ tone: "error", title: "Please enter a valid email address." });
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/offer-signups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), offer: "exit-intent", variant: variant.id, code: settings.code, consent }),
      });
      if (!response.ok) throw new Error(String(response.status));
    } catch {
      // Never hold the code hostage to our database: show it anyway.
    }
    setStatus("revealed");
  }

  const headline = variant.headline.replace("{percent}", String(settings.percentOff));

  return (
    <Modal open={open} onClose={close} labelledBy="exit-offer-title">
      <div className="h-1.5 bg-gradient-to-r from-primary via-primary/70 to-accent" />
      <div className="p-6 sm:p-7">
        <p className="mono-label text-[11px] text-primary">{settings.percentOff}% off · one-time code</p>
        <h2 id="exit-offer-title" className="mt-2 pr-6 text-2xl font-semibold leading-tight tracking-tight">
          {headline}
        </h2>

        {status === "revealed" ? (
          <div className="mt-5 space-y-3">
            <p className="text-sm text-foreground/80">Use this code at checkout. We&apos;ve also added it to your cart links.</p>
            <OfferCode code={settings.code} percentOff={settings.percentOff} />
            <button
              type="button"
              onClick={close}
              className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Keep browsing
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-3" noValidate>
            <p className="text-sm text-foreground/80">Enter your email and we&apos;ll show your code now.</p>
            <label htmlFor="exit-email" className="sr-only">
              Email address
            </label>
            <input
              id="exit-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="block w-full rounded-md border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <label className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 size-4 accent-[hsl(var(--primary))]"
              />
              Also send me occasional product news. Unsubscribe any time.
            </label>
            <button
              type="submit"
              disabled={status === "sending"}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {status === "sending" ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
              {variant.cta}
            </button>
            <button type="button" onClick={close} className="w-full py-1 text-xs text-muted-foreground hover:text-foreground/80">
              No thanks
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}
