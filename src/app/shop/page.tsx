import type { Metadata } from "next";
import { BookOpen, Check, FileText, LayoutDashboard, Library, ShieldCheck } from "lucide-react";

import { BuyButton } from "@/components/shop/BuyButton";
import { products, type ProductKind } from "@/data/products";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Practical AI e-books, a freelance business tracker template and international client paperwork, priced in USD with instant download.",
};

const kindIcon: Record<ProductKind, typeof BookOpen> = {
  ebook: BookOpen,
  bundle: Library,
  template: LayoutDashboard,
  paperwork: FileText,
};

const sections: { title: string; kinds: ProductKind[] }[] = [
  { title: "Templates & paperwork", kinds: ["template", "paperwork"] },
  { title: "AI guides", kinds: ["bundle", "ebook"] },
];

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-[#08080A] pb-24 pt-32 text-[#F2F0EB]">
      <div className="container-custom">
        <header className="max-w-3xl">
          <p className="mono-label text-primary">Alphacentauric Studio · Shop</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
            Tools we use to run our own studio
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-300">
            Pay in USD and download instantly. Checkout is handled by Gumroad, which charges any sales tax or VAT
            for your country and emails you a download link straight away.
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-zinc-400">
            <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
            Secure checkout by Gumroad. We never see your card details.
          </p>
        </header>

        {sections.map((section) => (
          <section key={section.title} aria-labelledby={`shop-${section.kinds[0]}`} className="mt-16">
            <h2 id={`shop-${section.kinds[0]}`} className="font-display text-2xl font-semibold">
              {section.title}
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products
                .filter((product) => section.kinds.includes(product.kind))
                .sort((a, b) => section.kinds.indexOf(a.kind) - section.kinds.indexOf(b.kind))
                .map((product) => {
                  const Icon = kindIcon[product.kind];
                  return (
                    <li
                      key={product.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
                    >
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image}
                          alt=""
                          loading="lazy"
                          className="aspect-[4/3] w-full bg-white object-contain"
                        />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-primary/25 to-transparent">
                          <Icon aria-hidden="true" className="size-14 text-primary" />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-semibold leading-snug">{product.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-zinc-300">{product.summary}</p>
                        <ul className="mt-4 space-y-1.5 text-sm text-zinc-400">
                          {product.includes.map((item) => (
                            <li key={item} className="flex gap-2">
                              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                              {item}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                          <span className="text-lg font-semibold">${product.priceUsd}</span>
                          <BuyButton product={product} />
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}

        <p className="mt-16 max-w-3xl text-sm leading-6 text-zinc-400">
          Need it customised for your business instead? <a href="/contact" className="text-primary underline-offset-4 hover:underline">Tell us about your project</a>.
          Refunds and download problems are handled through the link in your Gumroad receipt.
        </p>
      </div>
    </main>
  );
}
