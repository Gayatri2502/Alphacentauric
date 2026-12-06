"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { companyInfo } from "@/data/companyInfo";

export function Hero() {
  const [greetingOpen, setGreetingOpen] = useState(false);

  return (
    <section aria-label="Hero" className="relative overflow-hidden text-foreground border-b border-foreground/10">

      <div className="relative z-10 container-custom pt-6 lg:pt-8 pb-0">
        {/* main 3-col — text remains exact */}
        <div className="grid grid-cols-12 gap-6 lg:gap-4 items-center">
          {/* LEFT */}
          <div
            className="col-span-12 lg:col-span-4 xl:col-span-4 order-2 lg:order-1"
          >
            <p className="font-mono text-[12px] tracking-[0.14em] uppercase opacity-60 text-foreground">Helping brands create a digital presence</p>

            <h1 className="mt-3 font-display font-bold leading-[0.88] tracking-[-0.04em] text-foreground">
              <span className="block text-[clamp(2.4rem,6vw,4.2rem)]">BUILDING</span>
              <span className="block text-[clamp(2.4rem,6vw,4.2rem)] font-light tracking-[-0.03em] text-foreground/70">Alphacentauric</span>
              <span className="block text-[clamp(2.4rem,6vw,4.2rem)]">STUDIO</span>
            </h1>

            <p className="mt-5 max-w-[360px] text-[13.5px] leading-6 text-foreground/60">
              We build AI agents, automated workflows, websites and mobile apps, AI calling systems, smart assistants, ERP and CRM systems, project management tools, and data analytics solutions.
            </p>

            <a
              href={companyInfo.social.email}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-xs font-semibold tracking-widest uppercase text-primary-foreground hover:opacity-90 transition-colors"
            >
              Contact us
              <span className="flex size-6 items-center justify-center rounded-full bg-background text-white">
                <ArrowUpRight className="size-3.5" />
              </span>
            </a>
            <a href="#selected-designs" className="ml-4 inline-block text-xs underline underline-offset-4">Scroll Down ↓</a>
          </div>

          {/* CENTER — profile image */}
          <div
            className="col-span-12 lg:col-span-5 xl:col-span-4 order-1 lg:order-2 flex justify-center lg:pt-2"
          >
            <button
              type="button"
              aria-label="Say hello to the Alphacentauric Studio penguin"
              aria-expanded={greetingOpen}
              onClick={() => setGreetingOpen((open) => !open)}
              className="group relative mx-auto block max-w-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <span className={`pointer-events-none absolute right-0 top-4 z-10 max-w-[190px] rounded-[28px] bg-paper px-5 py-3 text-left text-sm font-medium leading-snug text-background shadow-lg transition-all duration-300 motion-reduce:transition-none group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 ${greetingOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-95 opacity-0"}`}>
                Hello! You landed in the right space. ✨
                <span className="absolute -bottom-1 left-7 size-3 rotate-45 bg-paper" />
              </span>
              <img
                src="/images/penguin-640.webp"
                srcSet="/images/penguin-320.webp 320w, /images/penguin-480.webp 480w, /images/penguin-640.webp 640w, /images/penguin-800.webp 800w, /images/penguin-1200.webp 1200w"
                sizes="(min-width: 1280px) 400px, (min-width: 640px) 380px, (max-width: 359px) calc(100vw - 40px), 320px"
                width={640}
                height={640}
                fetchPriority="high"
                alt="Penguin character representing Alphacentauric Studio"
                className="w-[320px] max-w-full sm:w-[380px] lg:w-[380px] xl:w-[400px] h-[420px] sm:h-[480px] lg:h-[520px] object-contain object-center transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                loading="eager"
              />
            </button>
          </div>

          {/* RIGHT stats */}
          <div
            className="col-span-12 lg:col-span-3 xl:col-span-4 order-3 flex lg:flex-col justify-between lg:justify-center gap-6 lg:gap-10 lg:pl-8 xl:pl-12 lg:text-right py-4 lg:py-0 border-y lg:border-y-0 border-foreground/10"
          >
            <div className="hidden lg:block space-y-7">
              <div>
                <div className="font-display font-bold text-[28px] leading-none tracking-[-0.02em] text-foreground">3+</div>
                <div className="mt-1 font-mono text-[11px] leading-4 tracking-wide uppercase opacity-60 text-foreground">Years in AI/ML</div>
              </div>
              <div>
                <div className="font-display font-bold text-[28px] leading-none tracking-[-0.02em] text-foreground">5</div>
                <div className="mt-1 font-mono text-[11px] leading-4 tracking-wide uppercase opacity-60 text-foreground">AI Projects Shipped</div>
              </div>
              <div>
                <div className="font-display font-bold text-[28px] leading-none tracking-[-0.02em] text-foreground">99.9%</div>
                <div className="mt-1 font-mono text-[11px] leading-4 tracking-wide uppercase opacity-60 text-foreground">Model Uptime</div>
              </div>
              <div>
                <div className="font-display font-bold text-[28px] leading-none tracking-[-0.02em] text-foreground">9</div>
                <div className="mt-1 font-mono text-[11px] leading-4 tracking-wide uppercase opacity-60 text-foreground">Engineers Supported</div>
              </div>
            </div>

            <div className="grid grid-cols-4 lg:hidden w-full gap-4 text-center">
              {[
                { v: "3+", l: "AI/ML yrs" },
                { v: "5", l: "AI builds" },
                { v: "99.9%", l: "Uptime" },
                { v: "9", l: "Engineers supported" },
              ].map((s) => (
                <div key={s.l} className="text-center">
                  <div className="font-display font-bold text-xl tracking-tight text-foreground">{s.v}</div>
                  <div className="font-mono text-[10px] uppercase opacity-60 text-foreground">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* bottom 4-col */}
        <div
          className="mt-6 lg:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-0 border-t border-foreground/10"
        >
          {[
            {
              title: "USER-CENTERED AI",
              desc: "Intelligent systems crafted around real user needs and production constraints.",
            },
            {
              title: "RESEARCH & STRATEGY",
              desc: "From paper to prod — evaluation, retrieval strategy and model choice that ships.",
            },
            {
              title: "SCALABLE & MODERN INFRA",
              desc: "Fast, observable and cost-aware — Kubernetes, vector DBs, and edge-ready serving.",
            },
            {
              title: "SEAMLESS MLOPS",
              desc: "Automated pipelines from training to monitoring for reliable deployment.",
            },
          ].map((item, i) => (
            <div key={item.title} className={`py-6 lg:py-7 px-0 lg:px-6 ${i !== 0 ? "border-l-0 lg:border-l border-foreground/10 lg:pl-6" : ""} ${i >= 2 ? "border-t lg:border-t-0 border-foreground/10" : ""}`}>
              <div className="font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-foreground">{item.title}</div>
              <div className="mt-2 text-[12.5px] leading-5 text-foreground/60 max-w-[240px]">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hero;