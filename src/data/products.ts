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
  image: book.cover,
  // Gumroad product URLs use the e-book id as the slug.
  gumroadUrl: `https://centauric.gumroad.com/l/${book.id}`,
}));

export const products: Product[] = [
  ...ebookProducts,
  {
    id: "ebook-bundle",
    kind: "bundle",
    title: "All 6 AI Guides Bundle",
    summary:
      "Every Alphacentauric e-book in one download, for less than the price of five separately.",
    includes: ["All 6 PDF e-books", "Free updates to these editions"],
    priceUsd: 9,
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
    gumroadUrl: "https://centauric.gumroad.com/l/usd-paperwork-pack",
  },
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
