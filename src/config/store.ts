/**
 * STORE SETTINGS — the "admin panel" for the shop.
 *
 * Every switch for the /shop pages lives in this one file. To change a
 * setting, edit the value here (GitHub's web editor is fine) and commit to
 * main: Vercel redeploys the site in about a minute.
 *
 * Why a file and not a WordPress-style admin screen: this site has no
 * database-backed settings or admin login for the public pages, and a file
 * gives you version history and one-click undo for free. If you later change
 * offers every week, move this object into Supabase and edit it from an owner-only admin page.
 *
 * Dates are ISO 8601 in UTC, e.g. "2027-01-31T23:59:59Z".
 * Discount codes must also exist in Gumroad (Checkout → Discounts), with the
 * same code and percentage, or Gumroad will reject them at checkout.
 */

export type CornerPosition = "bottom-right" | "bottom-left";

export const storeConfig = {
  /** Show the e-books (home page section + shop). */
  showEbooks: false,

  /**
   * Only these product ids appear in the shop (catalogue, product pages, sitemap).
   * Empty list = show every product. Other products keep their data and come back
   * when their id is added here.
   */
  listedProductIds: ["medicore-hospital-erp"] as string[],

  /** Set true once the e-books are published on Gumroad; until then their buttons say "Coming soon". */
  ebooksOnSale: false,

  /** One site-wide offer, shared by the top banner and the timed-offer popup. */
  offer: {
    /** Turn on after creating the code in Gumroad (Checkout → Discounts). */
    enabled: false,
    code: "LAUNCH20",
    percentOff: 20,
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2027-01-31T23:59:59Z",
  },

  /** Sticky banner at the top of every /shop page. */
  banner: {
    enabled: true,
    /** {percent}, {code} and {countdown} are filled in automatically. */
    message: "Launch offer: {percent}% off every template with code {code}",
    ctaText: "Browse templates",
    ctaHref: "/shop#catalogue",
    /** Show a live countdown to offer.endsAt. */
    showCountdown: true,
    /** Limit to some categories, e.g. ["website-template", "crm-erp"]. Empty = every /shop page. */
    onlyCategories: [] as string[],
    background: "hsl(var(--primary))",
    text: "hsl(var(--primary-foreground))",
  },

  /** Cart button that floats over the page. */
  floatingCart: {
    enabled: true,
    position: "bottom-right" as CornerPosition,
    showTotal: true,
    miniCart: true,
    /** Animation when an item is added. */
    addAnimation: "pulse" as "pulse" | "shake" | "none",
    /** "fixed" floats while scrolling; "absolute" stays at the bottom of the first screen. */
    positioning: "fixed" as "fixed" | "absolute",
    /** On phones: "full" (icon + total), "icon" (icon + badge only) or "hidden". */
    mobile: "icon" as "full" | "icon" | "hidden",
    badgeColor: "hsl(var(--primary))",
  },

  /** Popup when a desktop visitor moves the mouse up to leave the tab. Never shown on phones. */
  exitIntent: {
    /** Turn on after creating the code in Gumroad (Checkout → Discounts). */
    enabled: false,
    percentOff: 10,
    code: "STAY10",
    /** Pixels from the top edge that count as "leaving". Bigger = triggers more easily. */
    sensitivity: 12,
    /** Wait this long after the page opens before arming the popup. */
    armAfterSeconds: 8,
    /** Show again only after this many days. 0 = every visit (not recommended). */
    frequencyDays: 14,
    collectEmail: true,
    excludePaths: ["/shop/thank-you"] as string[],
    /** A/B test: each visitor gets one variant at random and keeps it. */
    variants: [
      { id: "a", headline: "Wait, take {percent}% off before you go", cta: "Claim my discount" },
      { id: "b", headline: "Before you leave: {percent}% off your first template", cta: "Show my code" },
    ],
  },

  /** Popup that shows the shared offer (above) with a countdown to offer.endsAt. */
  timedOffer: {
    enabled: true,
    headline: "Launch week pricing",
    /** {code} is filled in automatically. */
    subtext: "Use code {code} before the timer runs out.",
    ctaText: "Shop the launch",
    ctaHref: "/shop#catalogue",
    trigger: "scroll" as "immediate" | "delay" | "scroll",
    delaySeconds: 20,
    scrollPercent: 45,
  },

  /**
   * "Someone in Germany bought X" notices. OFF by default and real sales only:
   * invented buyers mislead customers and can break consumer-protection rules
   * (FTC Act s.5 in the US, the CMA/DMCC Act in the UK, the EU UCPD).
   * Data comes from Gumroad sales recorded by /api/gumroad/ping.
   */
  socialProof: {
    enabled: false,
    position: "bottom-left" as CornerPosition,
    intervalSeconds: 25,
    /** How many recent sales to rotate through. */
    maxItems: 6,
    /** Ignore sales older than this. */
    maxAgeDays: 30,
  },

  /** Ripple effect on product images while hovered (desktop only, off for reduced-motion users). */
  liquidHover: {
    enabled: true,
    /** Displacement strength in pixels (0–60). */
    intensity: 18,
    /** Wave frequency (0.005–0.05). Higher = tighter ripples. */
    frequency: 0.012,
    /** Length of one ripple cycle in milliseconds. */
    durationMs: 1600,
  },

  /** Points added to a lead's score. Total is stored as lead_score; 60+ is "hot". */
  leadScoring: {
    budget: { "under-1k": 5, "1k-3k": 15, "3k-8k": 25, "8k-20k": 35, "20k-plus": 40, "not-sure": 5 } as Record<string, number>,
    timeline: { asap: 20, "1-3-months": 15, "3-plus-months": 5, exploring: 0 } as Record<string, number>,
    hasCompany: 10,
    hasPhone: 5,
    /** Job titles containing any of these words score extra (decision makers). */
    seniorTitleWords: ["founder", "owner", "ceo", "cto", "director", "head", "vp", "partner", "manager"],
    seniorTitle: 15,
    hotThreshold: 60,
  },
} as const;

export type StoreConfig = typeof storeConfig;

/** True when the shared offer is live right now. */
export function offerIsLive(now = Date.now()): boolean {
  const { enabled, startsAt, endsAt } = storeConfig.offer;
  return enabled && now >= Date.parse(startsAt) && now <= Date.parse(endsAt);
}
