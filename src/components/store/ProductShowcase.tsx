import Link from "next/link";
import { ArrowLeft, Check, Mail, RotateCcw, ScrollText, ShieldCheck, X } from "lucide-react";
import type { ReactNode } from "react";

import { AddToCartButton, BuyNowButton } from "@/components/store/CartButtons";
import { CopyCommands } from "@/components/store/CopyCommands";
import { MediaGallery } from "@/components/store/MediaGallery";
import { categoryLabel } from "@/components/store/ProductCard";
import { SITE_URL } from "@/config/url";
import { formatUsd, type Product, type ProductDetails } from "@/data/products";

const SUPPORT_EMAIL = "alphacentauric.ai@gmail.com";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="scroll-mt-24 border-t border-border pt-8">
      <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5 text-[15px] leading-6 text-foreground/85">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function ProductJsonLd({ product, details }: { product: Product; details: ProductDetails }) {
  const url = `${SITE_URL}/shop/${product.id}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description ?? product.summary,
    image: [product.image, ...details.media.filter((m) => m.kind === "image").slice(0, 4).map((m) => m.src)]
      .filter(Boolean)
      .map((src) => new URL(src as string, SITE_URL).href),
    brand: { "@type": "Brand", name: "Alphacentauric Studio" },
    url,
    offers: {
      "@type": "Offer",
      price: product.priceUsd.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url,
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Long-form product page used when a product has `details` (spec strip, media, sections, sticky buy card). */
export function ProductShowcase({ product, details }: { product: Product; details: ProductDetails }) {
  const price = formatUsd(product.priceUsd);

  return (
    <div className="container-custom pb-24 pt-8">
      <ProductJsonLd product={product} details={details} />
      <Link href="/shop#catalogue" className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-white">
        <ArrowLeft aria-hidden="true" className="size-4" /> All products
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{categoryLabel(product.category)}</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{product.title}</h1>
        <p className="mt-3 text-[16px] leading-7 text-foreground/80">{details.tagline}</p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="min-w-0 space-y-10">
          <MediaGallery media={details.media} title={product.title} />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 lg:hidden">
            <p className="text-2xl font-semibold tracking-tight">
              {price} <span className="text-sm font-normal text-muted-foreground">one-time</span>
            </p>
            <BuyNowButton product={product} className="bg-primary px-5 py-3 text-sm text-primary-foreground hover:bg-primary hover:opacity-90" />
          </div>

          <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-border sm:grid-cols-3 xl:grid-cols-6">
            {details.specs.map((spec) => (
              <div key={spec.label} className="border-b border-r border-border px-4 py-3.5 [&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-last-child(-n+3)]:border-b-0 xl:border-b-0">
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{spec.label}</dt>
                <dd className="mt-1 text-[14px] font-medium">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <Section id="about" title="About this template">
            <div className="space-y-4 text-[15px] leading-7 text-foreground/85">
              {details.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Section>

          <Section id="best-for" title="Best for">
            <Ticks items={details.bestFor} />
          </Section>

          <Section id="modules" title="Included modules">
            <dl className="divide-y divide-border rounded-xl border border-border">
              {details.modules.map((m) => (
                <div key={m.area} className="grid gap-1 px-4 py-3.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[14px] font-semibold">{m.area}</dt>
                  <dd className="text-[14px] leading-6 text-foreground/80">{m.items}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="interactions" title="Animations and interactions">
            <Ticks items={details.interactions} />
          </Section>

          <Section id="demo-data" title="Demo data and what to connect">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border p-5">
                <h3 className="text-sm font-semibold">Included</h3>
                <ul className="mt-3 space-y-2.5 text-[14px] leading-6 text-foreground/85">
                  {details.demoData.included.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-border p-5">
                <h3 className="text-sm font-semibold">Not included</h3>
                <ul className="mt-3 space-y-2.5 text-[14px] leading-6 text-foreground/85">
                  {details.demoData.notIncluded.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <X aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          <Section id="zip" title="What's in the ZIP">
            <ul className="divide-y divide-border rounded-xl border border-border">
              {details.zipContents.map((f) => (
                <li key={f.path} className="grid gap-1 px-4 py-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4">
                  <code className="font-mono text-[13px] text-primary">{f.path}</code>
                  <span className="text-[14px] leading-6 text-foreground/80">{f.note}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="stack" title="Stack and requirements">
            <dl className="divide-y divide-border rounded-xl border border-border">
              {details.stack.map((s) => (
                <div key={s.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[14px] text-muted-foreground">{s.label}</dt>
                  <dd className="text-[14px] leading-6">{s.value}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="run" title="Run it locally">
            <CopyCommands commands={details.run} />
            <p className="mt-3 text-[14px] text-muted-foreground">{details.runNote}</p>
          </Section>

          <Section id="terms" title="Price, licence and delivery">
            <dl className="divide-y divide-border rounded-xl border border-border">
              {details.terms.map((t) => (
                <div key={t.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[14px] text-muted-foreground">{t.label}</dt>
                  <dd className="text-[14px] leading-6">
                    {t.value.includes("@") ? (
                      <a href={`mailto:${t.value}`} className="text-primary hover:underline">
                        {t.value}
                      </a>
                    ) : (
                      t.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          {details.faq?.length ? (
            <Section id="faq" title="Questions">
              <div className="divide-y divide-border rounded-xl border border-border">
                {details.faq.map((f) => (
                  <details key={f.q} className="group px-4 py-3.5">
                    <summary className="cursor-pointer list-none text-[14px] font-semibold marker:hidden">
                      <span className="mr-2 inline-block text-primary transition-transform group-open:rotate-45">+</span>
                      {f.q}
                    </summary>
                    <p className="mt-2 pl-5 text-[14px] leading-6 text-foreground/80">{f.a}</p>
                  </details>
                ))}
              </div>
            </Section>
          ) : null}
        </div>

        <aside aria-label="Buy" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold">Get {product.title.split(" — ")[0]}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">
              {price} <span className="text-sm font-normal text-muted-foreground">USD one-time</span>
            </p>
            <div className="mt-4 grid gap-2">
              <BuyNowButton product={product} className="w-full bg-primary px-4 py-3 text-sm text-primary-foreground hover:bg-primary hover:opacity-90" />
              <AddToCartButton product={product} className="w-full border border-border bg-transparent px-4 py-3 text-sm text-foreground hover:bg-white/5" />
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="size-3.5 text-primary" /> Secure checkout by Gumroad · instant download
            </p>
            <ul className="mt-5 space-y-2 border-t border-border pt-4 text-[14px]">
              {details.buyChecklist.map((item) => (
                <li key={item} className="flex gap-2">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <ul className="mt-5 space-y-2 border-t border-border pt-4 text-[13px]">
              <li>
                <a href="#terms" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white">
                  <ScrollText aria-hidden="true" className="size-4" /> Licence
                </a>
              </li>
              <li>
                <a href="#terms" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white">
                  <RotateCcw aria-hidden="true" className="size-4" /> Refunds
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Question about ${product.title}`)}`}
                  className="inline-flex items-center gap-2 text-muted-foreground hover:text-white"
                >
                  <Mail aria-hidden="true" className="size-4" /> Ask a question
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
