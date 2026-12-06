"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/** Only one marketing popup per browser session, so visitors aren't stacked with offers. */
const SLOT_KEY = "ac-popup-shown";

export function popupSlotFree(): boolean {
  try {
    return window.sessionStorage.getItem(SLOT_KEY) === null;
  } catch {
    return true;
  }
}

export function takePopupSlot(name: string) {
  try {
    window.sessionStorage.setItem(SLOT_KEY, name);
  } catch {
    // ignore
  }
}

/** True if `key` was stored less than `days` ago. */
export function seenWithin(key: string, days: number): boolean {
  if (days <= 0) return false;
  try {
    const at = Number(window.localStorage.getItem(key));
    return Number.isFinite(at) && at > 0 && Date.now() - at < days * 86_400_000;
  } catch {
    return false;
  }
}

export function markSeen(key: string) {
  try {
    window.localStorage.setItem(key, String(Date.now()));
  } catch {
    // ignore
  }
}

/** Live countdown to an ISO date. Returns null once it has passed. */
export function useCountdown(endsAt: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  if (now === null) return undefined; // not mounted yet (avoids a server/client mismatch)
  const left = Date.parse(endsAt) - now;
  if (!(left > 0)) return null;
  const s = Math.floor(left / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export function formatCountdown(c: { days: number; hours: number; minutes: number; seconds: number }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${c.days > 0 ? `${c.days}d ` : ""}${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`;
}

export function Modal({
  open,
  onClose,
  labelledBy,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
      <div aria-hidden="true" onClick={onClose} className="store-fade absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className="store-pop relative w-full max-w-md overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-2xl shadow-black/60 outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-white/10 hover:text-white"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}
