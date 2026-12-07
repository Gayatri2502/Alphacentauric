import { storeConfig } from "@/config/store";
import { demoProducts } from "@/data/demo-products";
import { ebooks } from "@/data/ebooks";

/**
 * Digital products sold through Gumroad (merchant of record).
 *
 * Gumroad takes the payment, charges and pays sales tax / VAT, and emails the
 * buyer a download link. This site only links to the Gumroad product page.
 *
 * To go live, create each product in the Gumroad dashboard, upload its file,
 * then paste the product URL (e.g. https://alphacentauric.gumroad.com/l/abc)
 * into `gumroadUrl` below. A product with an empty URL shows "Coming soon".
 * See docs/selling-on-gumroad.md.
 */

export type ProductKind = "ebook" | "bundle" | "template" | "paperwork";

/** Shop catalogue groups, in the order the filter chips show them. */
export const STORE_CATEGORIES = [
  { id: "website-template", label: "Website templates" },
  { id: "automation", label: "AI automations" },
  { id: "crm-erp", label: "CRM, ERP & business apps" },
  { id: "ebook", label: "E-books & guides" },
  { id: "paperwork", label: "Client paperwork" },
] as const;

export type StoreCategory = (typeof STORE_CATEGORIES)[number]["id"];

export interface Product {
  id: string;
  kind: ProductKind;
  title: string;
  /** One-line pitch shown on cards. */
  summary: string;
  /** What the buyer downloads. */
  includes: string[];
  /** Price in whole USD. Gumroad is the source of truth; keep these in sync. */
  priceUsd: number;
  image?: string;
  /** Public Gumroad product URL. Empty until the product exists on Gumroad. */
  gumroadUrl: string;
  category: StoreCategory;
  /** Short tags shown on cards, e.g. the tech stack. */
  tags?: string[];
  /** Longer description for the product page. */
  description?: string;
  /** Placeholder product for previewing the shop design. Never for sale. */
  demo?: boolean;
  /** Shown first under "Featured" sort. */
  featured?: boolean;
}

const ebookSummaries: Record<string, string> = {
  "ecommerce-on-autopilot":
    "Practical AI workflows for product listings, customer service and store operations.",
  "student-and-job-seekers":
    "Use AI to research roles, tailor applications and prepare for interviews.",
  "freelancers-ai-multiplier":
    "Win, deliver and invoice client work faster with AI-assisted systems.",
  "creator-economy":
    "Plan, produce and repurpose content with an AI-assisted creator workflow.",
  "merchant-trader":
    "Verify parties, check lab reports, price from landed cost and protect payments.",
  "ai-for-educators":
    "Lesson planning, feedback and course building with AI, done responsibly.",
};

const ebookProducts: Product[] = ebooks.map((book) => ({
  id: book.id,
  kind: "ebook",
  title: book.title,
  summary:
    ebookSummaries[book.id] ??
    "A practical AI guide from Alphacentauric Studio.",
  includes: [
    "Step-by-step PDF manual with screenshots",
    "Companion kit: spreadsheets, tools and n8n workflows",
    "Free updates to this edition",
  ],
  priceUsd: 2,
  category: "ebook",
  tags: ["PDF", "Kit"],
  image: book.cover,
  // Gumroad product URLs use the e-book id as the slug. Empty (= "Coming soon") until published.
  gumroadUrl: storeConfig.ebooksOnSale ? `https://centauric.gumroad.com/l/${book.id}` : "",
}));

const realProducts: Product[] = [
  ...ebookProducts,
  {
    id: "ebook-bundle",
    kind: "bundle",
    title: "All 6 AI Guides Bundle",
    summary:
      "Every Alphacentauric e-book in one download, for less than the price of five separately.",
    includes: ["All 6 PDF e-books", "Free updates to these editions"],
    priceUsd: 9,
    category: "ebook",
    tags: ["6 PDFs"],
    image: ebooks[0]?.cover,
    gumroadUrl: "",
  },
  {
    id: "freelance-tracker-template",
    kind: "template",
    title: "Freelance. Tracker — Source Code Template",
    summary:
      "The React + Firebase invoice, expense and time tracker we run our own studio on.",
    includes: [
      "Full source code (React, Vite, Firebase)",
      "Step-by-step setup guide",
      "Licence for one business, including client projects",
    ],
    priceUsd: 79,
    category: "crm-erp",
    tags: ["React", "Firebase", "Vite"],
    featured: true,
    gumroadUrl: "https://centauric.gumroad.com/l/freelance-tracker-template",
  },
  {
    id: "usd-paperwork-pack",
    kind: "paperwork",
    title: "International Client Paperwork Pack (USD)",
    summary:
      "Fillable quotation, invoice, NDA, service agreement and SOW for US, UK and EU clients.",
    includes: [
      "5 fillable PDF templates",
      "How-to guide with clause notes",
      "No GST or PAN fields, priced in USD",
    ],
    priceUsd: 39,
    category: "paperwork",
    tags: ["5 PDFs", "USD"],
    gumroadUrl: "https://centauric.gumroad.com/l/usd-paperwork-pack",
  },
];

/** Every product the site knows about. Demo products are included only while storeConfig.showDemoProducts is true. */
export const products: Product[] = [
  ...(storeConfig.showDemoProducts ? demoProducts : []),
  ...realProducts.filter((p) => storeConfig.showEbooks || p.category !== "ebook"),
];

export function productById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

/** Only accept real Gumroad product URLs, so a typo can't send buyers elsewhere. */
export function isGumroadUrl(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return (
      protocol === "https:" &&
      (hostname === "gumroad.com" || hostname.endsWith(".gumroad.com"))
    );
  } catch {
    return false;
  }
}

/** "$1,990" — always en-US so browsers in other locales don't show "US$". */
export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Gumroad checkout link, with a discount code in the path when one is given. */
export function checkoutUrl(product: Product, code?: string | null): string | null {
  if (!isGumroadUrl(product.gumroadUrl)) return null;
  const url = new URL(product.gumroadUrl);
  if (code && /^[A-Za-z0-9_-]{2,40}$/.test(code)) url.pathname = `${url.pathname.replace(/\/$/, "")}/${code}`;
  url.searchParams.set("wanted", "true");
  return url.toString();
}
