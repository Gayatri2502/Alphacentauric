import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ArrowDown, Code2, CreditCard, Download, Package, ShieldCheck, Wrench } from "lucide-react";

import { Catalogue } from "@/components/store/Catalogue";
import { LeadForm } from "@/components/store/LeadForm";
import { products } from "@/data/products";

export const metadata: Metadata = pageMetadata({
  title: "Shop — Templates, AI automations and business apps",
  description: "Website templates, AI automation workflows, CRM and ERP starter apps, AI e-books and client paperwork. Pay once in USD, download instantly, keep the source code.",
  path: "/shop",
});

const valuePoints = [
  { icon: Code2, title: "Full source, not a subscription", body: "You get the code, setup guide and licence. Host it wherever you like." },
  { icon: CreditCard, title: "Pay once, in USD", body: "Gumroad handles the payment and adds sales tax or VAT for your country." },
  { icon: Wrench, title: "Built by a working studio", body: "We run our own business on these tools, and we can customise any of them." },
];

const steps = [
  { icon: Package, title: "Pick a product", body: "Read what's included, the tech it uses and the licence on its page." },
  { icon: ShieldCheck, title: "Pay on Gumroad", body: "Secure checkout. We never see your card details." },
  { icon: Download, title: "Download and run", body: "The download link arrives by email straight away. Follow the setup guide." },
];

const faqs = [
  {
    q: "What exactly do I download?",
    a: "Each product page lists its files. Templates and apps include the full source code and a setup guide; automations include the workflow files; e-books include a step-by-step PDF manual and a working kit.",
  },
  {
    q: "Can I use it for client work?",
    a: "Yes for templates and apps, under the licence on the product page (one business, including projects you build for your clients). You can't resell the template itself.",
  },
  {
    q: "Do I need to be a developer?",
    a: "E-books and paperwork, no. Templates and automations assume basic comfort with deploying a website or running n8n. If that isn't you, ask us to set it up.",
  },
  {
    q: "Is it a subscription?",
    a: "No. You pay once and keep what you downloaded, including any fixes to that edition.",
  },
  {
    q: "Why does my cart open a separate checkout for each product?",
    a: "Our payment provider, Gumroad, takes one product per checkout link from an outside website. The cart keeps track of what you've paid for. Bundles let you buy several items in one payment.",
  },
  {
    q: "Refunds and support?",
    a: "Use the link in your Gumroad receipt for download problems and refunds. For setup questions, email us and we'll help.",
  },
];

export default function ShopPage() {
  const realCount = products.filter((p) => !p.demo).length;

  return (
    <div className="pb-24">
      <section className="container-custom grid items-center gap-10 pb-6 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16 lg:pt-20">
        <div>
          <p className="mono-label text-primary">Alphacentauric Studio · Shop</p>
          <h1 className="mt-4 text-[2.1rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-[3.6rem]">
            Ready-made business software.
            <span className="block text-muted-foreground">Complete source code.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-7 text-foreground/80">
            Website templates, AI automations, CRM and ERP starter apps, plus practical AI guides. Pick one, launch this week and own it outright.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <a href="#catalogue" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">
              Browse catalogue <ArrowDown aria-hidden="true" className="size-4" />
            </a>
            <a href="#how" className="inline-flex items-center rounded-lg px-4 py-3 text-sm font-semibold text-foreground hover:bg-white/5">
              How it works
            </a>
          </div>
        </div>

        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {valuePoints.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-3.5 px-5 py-4">
              <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-[15px] font-semibold">{title}</p>
                <p className="mt-0.5 text-[13.5px] leading-5 text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="catalogue" aria-labelledby="catalogue-title" className="container-custom mt-14 scroll-mt-24">
        <h2 id="catalogue-title" className="sr-only">
          Catalogue ({realCount} available)
        </h2>
        <Catalogue />
      </section>

      <section id="how" aria-labelledby="how-title" className="container-custom mt-24 scroll-mt-24">
        <h2 id="how-title" className="text-2xl font-semibold tracking-tight">
          How it works
        </h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="rounded-lg border border-border p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-md bg-primary/15 font-mono text-xs font-semibold text-primary">{i + 1}</span>
                <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-3 text-sm font-semibold">{title}</p>
              <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="custom" aria-labelledby="custom-title" className="container-custom mt-20 scroll-mt-24">
        <div className="grid overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
          <div className="border-b border-border p-6 lg:border-b-0 lg:border-r">
            <p className="mono-label text-[11px] text-primary">Custom build</p>
            <h2 id="custom-title" className="mt-2 text-2xl font-semibold tracking-tight">
              Want it set up or changed for you?
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              We install, rebrand and extend any product here: your logo and domain, extra modules, integrations with the tools you already use.
            </p>
            <ul className="mt-5 space-y-2 text-[13px] text-foreground/80">
              <li>· Fixed quote in USD before any work starts</li>
              <li>· Reply within one business day</li>
              <li>· Most setups take 1–2 weeks</li>
            </ul>
          </div>
          <LeadForm />
        </div>
      </section>

      <section aria-labelledby="faq-title" className="container-custom mt-20 max-w-3xl">
        <h2 id="faq-title" className="text-2xl font-semibold tracking-tight">
          Questions
        </h2>
        <div className="mt-5 divide-y divide-white/10 border-y border-border">
          {faqs.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-foreground">
                {item.q}
                <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-xs text-muted-foreground">Prices in USD. Checkout by Gumroad, which adds sales tax or VAT where required.</p>
      </section>
    </div>
  );
}
