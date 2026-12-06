import type { Product } from "@/data/products";

/**
 * DEMO PRODUCTS — placeholders that show how the shop looks with a full
 * catalogue. They are labelled "Preview" on the site and cannot be bought.
 *
 * To remove them: set `showDemoProducts: false` in src/config/store.ts,
 * or delete entries from this array (and their images in
 * public/images/shop/demo/). Nothing else depends on them.
 */
export const demoProducts: Product[] = [
  {
    id: "demo-meridian-saas-site",
    kind: "template",
    category: "website-template",
    title: "Meridian — SaaS Website Template",
    summary: "A fast marketing site for a software product: landing page, pricing, blog and docs.",
    description:
      "Ten responsive pages built with Next.js and Tailwind CSS. Edit text and colours in one config file, deploy free on Vercel, and connect your own sign-up or waitlist form.",
    includes: ["Full Next.js + Tailwind source", "10 pages, light and dark", "Setup and deploy guide"],
    tags: ["Next.js", "Tailwind", "Dark & light"],
    priceUsd: 100,
    image: "/images/shop/demo/meridian.svg",
    gumroadUrl: "",
    demo: true,
    featured: true,
  },
  {
    id: "demo-lead-inbox-automation",
    kind: "template",
    category: "automation",
    title: "Lead Inbox — AI Lead Triage Automation",
    summary: "Scores every website enquiry, drafts a reply and logs it in your CRM, using a free local AI model.",
    description:
      "An n8n workflow that reads new form submissions, scores them on budget and fit, writes a first reply for you to approve, and adds the lead to a Google Sheet or CRM. Runs on a free Ollama model, so there is no per-message AI bill.",
    includes: ["n8n workflow file", "Scoring rules you can edit", "Video walkthrough", "30 days of email support"],
    tags: ["n8n", "Ollama", "Gmail"],
    priceUsd: 300,
    image: "/images/shop/demo/lead-inbox.svg",
    gumroadUrl: "",
    demo: true,
  },
  {
    id: "demo-support-desk-agent",
    kind: "template",
    category: "automation",
    title: "Helpline — AI Support Desk Agent",
    summary: "Answers customer questions from your own help docs and hands hard cases to a person.",
    description:
      "A retrieval-based support agent (it looks up answers in your documents before replying) with a website chat widget, an admin page for reviewing conversations, and a hand-off rule that emails your team when the agent is unsure.",
    includes: ["Agent + chat widget source", "Admin review page", "Setup on your own server or Vercel", "60-minute onboarding call"],
    tags: ["RAG", "Next.js", "Postgres"],
    priceUsd: 700,
    image: "/images/shop/demo/helpline.svg",
    gumroadUrl: "",
    demo: true,
  },
  {
    id: "demo-pipeline-crm",
    kind: "template",
    category: "crm-erp",
    title: "Pipeline — CRM Template for Agencies",
    summary: "Contacts, deals board, follow-up reminders and a revenue dashboard you own outright.",
    description:
      "A self-hosted CRM for small agencies and consultancies: drag-and-drop deal stages, email follow-up reminders, CSV import and export, and role-based access for up to 25 users. No monthly per-seat fees.",
    includes: ["Full source code", "Database schema + seed data", "Deploy guide", "Licence for one business"],
    tags: ["React", "Supabase", "Role-based access"],
    priceUsd: 990,
    image: "/images/shop/demo/pipeline.svg",
    gumroadUrl: "",
    demo: true,
    featured: true,
  },
  {
    id: "demo-atlas-erp",
    kind: "template",
    category: "crm-erp",
    title: "Atlas — ERP Starter for Product Businesses",
    summary: "Inventory, purchase orders, sales orders and invoicing in one dashboard.",
    description:
      "A starting point for a small-business ERP: stock levels across warehouses, purchase and sales orders, invoices in USD/EUR/GBP, and reports. Built to be extended for your own workflow.",
    includes: ["Full source code", "Inventory, orders and invoicing modules", "Admin and staff roles", "Two-hour handover call"],
    tags: ["Next.js", "Postgres", "Multi-currency"],
    priceUsd: 1990,
    image: "/images/shop/demo/atlas.svg",
    gumroadUrl: "",
    demo: true,
  },
];
