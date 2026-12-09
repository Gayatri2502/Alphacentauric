import { storeConfig } from "@/config/store";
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
  /** Short muted looping clip shown on the catalogue card instead of the image (the image shows on hover). */
  cardVideo?: string;
  /** Public Gumroad product URL. Empty until the product exists on Gumroad. */
  gumroadUrl: string;
  category: StoreCategory;
  /** Short tags shown on cards, e.g. the tech stack. */
  tags?: string[];
  /** Longer description for the product page. */
  description?: string;
  /** Shown first under "Featured" sort. */
  featured?: boolean;
  /** Rich product page content (spec strip, media gallery, sections). Optional. */
  details?: ProductDetails;
}

export interface ProductMedia {
  kind: "image" | "video";
  src: string;
  alt: string;
  /** Still frame for videos and the thumbnail strip. Images use src. */
  poster?: string;
  caption?: string;
  /** Videos only: has a soundtrack, so it starts muted with controls and no autoplay. */
  sound?: boolean;
}

export interface ProductDetails {
  /** Sentence under the title. */
  tagline: string;
  /** The label/value strip under the media, e.g. Stack · React 18. */
  specs: { label: string; value: string }[];
  /** First item is the main stage: put the screen recording first. */
  media: ProductMedia[];
  about: string[];
  bestFor: string[];
  modules: { area: string; items: string }[];
  interactions: string[];
  demoData: { included: string[]; notIncluded: string[] };
  zipContents: { path: string; note: string }[];
  stack: { label: string; value: string }[];
  /** Terminal commands, one per line, shown with a Copy button. */
  run: string[];
  runNote: string;
  terms: { label: string; value: string }[];
  /** Checklist in the sticky buy card. */
  buyChecklist: string[];
  faq?: { q: string; a: string }[];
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

const medicore: Product = {
  id: "medicore-hospital-erp",
  kind: "template",
  title: "MediCore — Hospital ERP UI Template",
  summary:
    "A premium React + TypeScript hospital ERP front end: 16 roles, 35+ connected modules, light and dark themes.",
  includes: [
    "Full source code (React 18, TypeScript, Vite, Tailwind CSS)",
    "35+ working modules with realistic demo data",
    "README with setup, customising and production notes",
    "Commercial licence for unlimited end products",
  ],
  priceUsd: 69,
  image: "/images/shop/medicore/cover.jpg",
  cardVideo: "/videos/shop/medicore-card.mp4",
  gumroadUrl: "https://centauric.gumroad.com/l/medicore-hospital-erp",
  category: "crm-erp",
  tags: ["React 18", "TypeScript", "Tailwind", "Light & Dark"],
  featured: true,
  description:
    "MediCore is a complete, clickable hospital management front end. Patients, appointments, wards, pharmacy, lab, billing, insurance, HR and analytics are all connected, so one action updates every screen it should.",
  details: {
    tagline:
      "A hospital ERP front end you can demo to a client today and wire to your own API tomorrow.",
    specs: [
      { label: "Category", value: "Hospital ERP UI" },
      { label: "Modules", value: "35+ connected" },
      { label: "Interface", value: "Light & Dark" },
      { label: "Stack", value: "React 18 · Vite · TS" },
      { label: "Licence", value: "Unlimited projects" },
      { label: "Delivery", value: "ZIP by email" },
    ],
    media: [
      {
        kind: "video",
        src: "/videos/shop/medicore-walkthrough.mp4",
        poster: "/images/shop/medicore/walkthrough-poster.webp",
        alt: "40-second screen recording of MediCore: dashboard, patients, appointments, beds, billing and dark mode",
        caption: "Screen recording · 40 s walkthrough",
      },
      {
        kind: "video",
        src: "/videos/shop/medicore-tour.mp4",
        poster: "/images/shop/medicore/tour-poster.webp",
        alt: "Two-minute guided tour of every MediCore module in light and dark themes",
        caption: "Guided tour · every module, light and dark",
        sound: true,
      },
      { kind: "image", src: "/images/shop/medicore/dashboard-light.webp", alt: "Executive dashboard, light theme" },
      { kind: "image", src: "/images/shop/medicore/dashboard-dark.webp", alt: "Executive dashboard, dark theme" },
      { kind: "image", src: "/images/shop/medicore/patients-light.webp", alt: "Patient directory with search, filters and CSV export" },
      { kind: "image", src: "/images/shop/medicore/profile-dark.webp", alt: "11-tab patient profile" },
      { kind: "image", src: "/images/shop/medicore/timeline-light.webp", alt: "Patient activity timeline" },
      { kind: "image", src: "/images/shop/medicore/appts-week-dark.webp", alt: "Appointment calendar, week view" },
      { kind: "image", src: "/images/shop/medicore/appts-month-light.webp", alt: "Appointment calendar, month view" },
      { kind: "image", src: "/images/shop/medicore/beds-dark.webp", alt: "Live bed and ward floor view" },
      { kind: "image", src: "/images/shop/medicore/admit-light.webp", alt: "Admit a patient to a chosen bed" },
      { kind: "image", src: "/images/shop/medicore/invoice-dark.webp", alt: "Print-ready invoice preview" },
      { kind: "image", src: "/images/shop/medicore/billing-light.webp", alt: "Billing and invoices" },
      { kind: "image", src: "/images/shop/medicore/pharmacy-dark.webp", alt: "Pharmacy stock, expiry and reorder alerts" },
      { kind: "image", src: "/images/shop/medicore/analytics-light.webp", alt: "Analytics with 8 report tabs" },
      { kind: "image", src: "/images/shop/medicore/palette-dark.webp", alt: "Command palette search (Ctrl/⌘ K)" },
      { kind: "image", src: "/images/shop/medicore/matrix-light.webp", alt: "Role-based access matrix" },
      { kind: "image", src: "/images/shop/medicore/portal-dark.webp", alt: "Patient portal" },
      { kind: "image", src: "/images/shop/medicore/mobile.webp", alt: "Responsive mobile layout, light and dark" },
    ],
    about: [
      "MediCore is a frontend-only hospital ERP template. Every screen works: you can register a patient, book and check them in, write a prescription, dispense it, admit them to a bed, raise an invoice and collect payment, and watch the dashboard, stock and ledger update.",
      "It ships with a deterministic demo database (124 patients, 600+ invoices, 500+ appointments and more), so client demos never look empty. All data stays in the browser; there is no server to set up.",
      "When you are ready for production, every read and write goes through one data-service file, so you point it at your own API and the interface keeps working.",
    ],
    bestFor: [
      "Agencies and freelancers pitching hospital, clinic or diagnostic-centre software",
      "Startups building a healthcare SaaS who want a finished UI before the backend",
      "Developers who need a realistic, role-based admin app to learn from or extend",
      "Founders who want a polished product demo for investors or pilot customers",
    ],
    modules: [
      { area: "Overview", items: "Role-aware executive dashboard (12 KPIs, 10 charts), patient portal" },
      { area: "Patients", items: "Directory and registration, 11-tab profile with timeline, appointments calendar (day/week/month/list), consent-based record sharing" },
      { area: "Clinical", items: "Consultations (ICD-10), e-prescriptions, IPD admissions, beds and wards floor view, emergency triage, operation theatre, nursing MAR" },
      { area: "Diagnostics", items: "Lab and radiology orders from sample to report, test catalogue" },
      { area: "Pharmacy & stock", items: "Medicines with batches, expiry and reorder alerts, purchase orders with approval, vendors" },
      { area: "Finance", items: "Billing and invoices (print/PDF preview), packages and estimates, insurance claims, schemes, accounts ledger, approvals" },
      { area: "Workforce", items: "Doctor profiles, employees and roster, attendance, leave, payroll from attendance" },
      { area: "Quality & admin", items: "Incidents, biomedical waste, equipment, break-glass access log, users and roles, access matrix, audit log, settings" },
      { area: "Analytics", items: "8 report tabs with date ranges and CSV export" },
    ],
    interactions: [
      "Apple-inspired glass UI with separately tuned light and dark themes (not a colour inversion)",
      "Command palette (Ctrl/⌘ K) that searches patients, invoices, medicines and modules",
      "Framer Motion page transitions, drawers, toasts and animated charts",
      "Data tables with search, filters, sorting, column picker, pagination, bulk actions and CSV export",
      "Validated create and edit forms (Zod) with searchable dropdowns",
      "16 role-based logins with a 2-step code, doctor care-team scoping and break-glass access",
      "Responsive down to phones, with a mobile drawer and bottom navigation",
    ],
    demoData: {
      included: [
        "Deterministic demo database that regenerates the same records every time",
        "Dates relative to today, so “today” views are always full",
        "Workflows that update stock, beds, invoices and the ledger",
        "Simulated SMS/WhatsApp queue, 2-step login, payments and ABHA checks",
        "14 Playwright end-to-end tests",
      ],
      notIncluded: [
        "A backend, database or real authentication (data lives in the browser)",
        "Real payment, SMS, insurance or ABDM integrations",
        "Certification for real patient data. Read “Going to production” in the README first",
      ],
    },
    zipContents: [
      { path: "src/", note: "App source: pages, modules registry, design system, charts, store" },
      { path: "src/data/seed.ts", note: "Demo data generator. Edit it to change names, volumes or currency" },
      { path: "src/store/db.ts", note: "The single data-service layer to point at your API" },
      { path: "tests/", note: "Playwright end-to-end tests" },
      { path: "docs/screenshots/", note: "Listing screenshots, light and dark" },
      { path: "README.md", note: "Setup, demo logins, customising and production checklist" },
      { path: "LICENSE.md", note: "Commercial template licence" },
    ],
    stack: [
      { label: "Framework", value: "React 18, TypeScript (strict), Vite" },
      { label: "Styling", value: "Tailwind CSS 3 with CSS-variable themes" },
      { label: "Motion & charts", value: "Framer Motion, Recharts" },
      { label: "State & forms", value: "Zustand (persisted), Zod validation" },
      { label: "Icons", value: "lucide-react" },
      { label: "Requirements", value: "Node 18+, any modern browser. No API keys or env vars" },
      { label: "Hosting", value: "Static build: Vercel, Netlify, GitHub Pages or any web server" },
    ],
    run: ["npm install", "npm run dev"],
    runNote: "Opens at http://localhost:5173. Run npm run build for a static production build in dist/.",
    terms: [
      { label: "Price", value: "$69 USD, one-time. No subscription" },
      { label: "Taxes", value: "Calculated and collected by Gumroad at checkout" },
      { label: "Licence", value: "Unlimited personal and client end products. No resale or redistribution as a template" },
      { label: "Delivery", value: "Instant ZIP download, also emailed by Gumroad" },
      { label: "Refunds", value: "If it won't run and we can't fix it within 7 days, you get a full refund" },
      { label: "Support", value: "alphacentauric.ai@gmail.com" },
    ],
    buyChecklist: [
      "Complete source code",
      "35+ modules, 16 roles",
      "Light and dark themes",
      "Commercial licence",
      "Free updates to v1",
    ],
    faq: [
      { q: "Does it include a backend?", a: "No. It is a frontend template with an in-browser demo database. The README explains how to connect your own API." },
      { q: "Can I use it for client projects?", a: "Yes, for unlimited end products. You can't resell or share the template itself." },
      { q: "Can I change the currency, names and branding?", a: "Yes. Colours are CSS variables, branding lives in a few files and all demo data comes from one generator." },
    ],
  },
};

const realProducts: Product[] = [
  medicore,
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

/** Products shown on the site, in catalogue order (see storeConfig.listedProductIds and showEbooks). */
export const products: Product[] = realProducts.filter(
  (p) =>
    (storeConfig.showEbooks || p.category !== "ebook") &&
    (storeConfig.listedProductIds.length === 0 || storeConfig.listedProductIds.includes(p.id)),
);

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
