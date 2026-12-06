"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

import { productById, type Product } from "@/data/products";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Toasts: small notices that match the site theme (no browser alerts) */
/* ------------------------------------------------------------------ */

type ToastTone = "success" | "error" | "info";
interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  body?: string;
}

const ToastContext = createContext<((toast: Omit<Toast, "id">) => void) | null>(null);

export function useToast() {
  const push = useContext(ToastContext);
  if (!push) throw new Error("useToast must be used inside <StoreProviders>");
  return push;
}

const toneIcon = { success: CheckCircle2, error: AlertCircle, info: Info } as const;

function Toaster({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-14 z-[90] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6"
    >
      {toasts.map((toast) => {
        const Icon = toneIcon[toast.tone];
        return (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            className="store-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-border bg-card/95 p-3.5 text-sm text-foreground shadow-2xl shadow-black/50 backdrop-blur"
          >
            <Icon
              aria-hidden="true"
              className={cn(
                "mt-0.5 size-4 shrink-0",
                toast.tone === "success" && "text-primary",
                toast.tone === "error" && "text-red-400",
                toast.tone === "info" && "text-accent",
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-5">{toast.title}</p>
              {toast.body ? <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{toast.body}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss"
              className="-m-1 rounded p-1 text-muted-foreground hover:text-foreground/90"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cart: digital goods, so each product is in the cart at most once    */
/* ------------------------------------------------------------------ */

const CART_KEY = "ac-cart-v1";
const CODE_KEY = "ac-offer-code-v1";

interface CartState {
  items: Product[];
  /** Product ids opened in Gumroad from the mini cart. */
  opened: string[];
  has: (id: string) => boolean;
  add: (product: Product) => void;
  remove: (id: string) => void;
  markOpened: (id: string) => void;
  clear: () => void;
  totalUsd: number;
  /** Bumps every time an item is added; drives the cart animation. */
  addedTick: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Discount code the visitor claimed from a popup, applied to checkout links. */
  code: string | null;
  setCode: (code: string | null) => void;
}

const CartContext = createContext<CartState | null>(null);

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside <StoreProviders>");
  return cart;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProviders({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const pushToast = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = nextId.current++;
      setToasts((all) => [...all.slice(-2), { ...toast, id }]);
      window.setTimeout(() => dismiss(id), toast.tone === "error" ? 7000 : 4000);
    },
    [dismiss],
  );

  const [ids, setIds] = useState<string[]>([]);
  const [opened, setOpened] = useState<string[]>([]);
  const [code, setCodeState] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [addedTick, setAddedTick] = useState(0);
  const loaded = useRef(false);

  useEffect(() => {
    const saved = readJson<{ ids?: unknown; opened?: unknown }>(CART_KEY, {});
    const valid = (list: unknown) =>
      Array.isArray(list) ? list.filter((id): id is string => typeof id === "string" && Boolean(productById(id))) : [];
    setIds(valid(saved.ids));
    setOpened(valid(saved.opened));
    setCodeState(readJson<string | null>(CODE_KEY, null));
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify({ ids, opened }));
    } catch {
      // Private mode or storage full: the cart still works for this visit.
    }
  }, [ids, opened]);

  const setCode = useCallback((value: string | null) => {
    setCodeState(value);
    try {
      if (value) window.localStorage.setItem(CODE_KEY, JSON.stringify(value));
      else window.localStorage.removeItem(CODE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const cart = useMemo<CartState>(() => {
    const items = ids.map((id) => productById(id)).filter((p): p is Product => Boolean(p));
    return {
      items,
      opened,
      has: (id) => ids.includes(id),
      add: (product) => {
        setIds((all) => (all.includes(product.id) ? all : [...all, product.id]));
        setOpened((all) => all.filter((id) => id !== product.id));
        setAddedTick((tick) => tick + 1);
      },
      remove: (id) => {
        setIds((all) => all.filter((item) => item !== id));
        setOpened((all) => all.filter((item) => item !== id));
      },
      markOpened: (id) => setOpened((all) => (all.includes(id) ? all : [...all, id])),
      clear: () => {
        setIds([]);
        setOpened([]);
      },
      totalUsd: items.reduce((sum, item) => sum + item.priceUsd, 0),
      addedTick,
      open,
      setOpen,
      code,
      setCode,
    };
  }, [ids, opened, addedTick, open, code, setCode]);

  return (
    <ToastContext.Provider value={pushToast}>
      <CartContext.Provider value={cart}>
        {children}
        <Toaster toasts={toasts} dismiss={dismiss} />
      </CartContext.Provider>
    </ToastContext.Provider>
  );
}
