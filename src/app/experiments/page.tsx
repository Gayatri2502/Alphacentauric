import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ArrowUpRight, FlaskConical } from "lucide-react";

import ScrollingAnimation from "@/components/ui/scrolling-animation";
import repositories from "@/data/github-repositories.json";

const excluded = new Set([
  "time-series-forecasting-abi",
  "llm-evaluation-observability",
  "latent-diffusion-imbalanced-classification",
]);

type LabDetails = {
  title: string;
  screenshot: string;
  liveUrl: string;
  description?: string;
  repositoryUrl?: string;
};

const verifiedDeployments: Record<string, LabDetails> = {
  "multi-agent-research-assistant-langgraph-autogen-langchain-ollama": {
    title: "Research Studio",
    screenshot: "/images/lab/research.jpg",
    liveUrl: "https://multi-agent-research-langgraph-autogen-langchain-ollama.vercel.app/",
    description: "Explore papers and review cited reports in the multi-agent workspace. Running research requires a local backend.",
  },
  "textbook-assistant-rag-langchain": {
    title: "Textbook Assistant",
    screenshot: "/images/lab/textbook.jpg",
    liveUrl: "https://textbook-assistant-rag-langchain.vercel.app/",
  },
  "f1-race-strategy-predictor": {
    title: "F1 StrategyCast",
    screenshot: "/images/lab/f1-strategycast.jpg",
    liveUrl: "https://f1-strategycast.vercel.app/",
    repositoryUrl: "https://github.com/Gayatri2502/f1-strategycast",
    description: "Explore race replays and compare pit-stop strategies in an interactive demo with illustrative data.",
  },
  "statlab-statistics-playground": {
    title: "StatLab",
    screenshot: "/images/lab/statlab.jpg",
    liveUrl: "https://statistics-playground.vercel.app/",
    description: "Learn statistics through business questions: descriptive stats, probability, distributions, correlation and the Central Limit Theorem, with editable data and a quiz.",
  },
  "alphacentauric-business-intelligence-time-series": {
    title: "SolarIQ",
    screenshot: "/images/lab/solariq.jpg",
    liveUrl: "https://alphacentauric-bi.vercel.app/",
    description: "Explore solar generation, inverter performance, grid exchange, and time-series forecasts.",
  },
};

export const metadata: Metadata = pageMetadata({
  title: "AI Experiments",
  description: "Live AI lab demos from Alphacentauric Studio: multi-agent research, retrieval-augmented assistants, forecasting dashboards and more.",
  path: "/experiments",
});

export default function ExperimentsPage() {
  const lab = repositories.filter((repo) => repo.lab && !excluded.has(repo.name));

  return (
    <div className="min-h-screen">
      <ScrollingAnimation title="AI LAB" subtitle="ML Experiments • 2024—2026" />
      <section className="container-custom py-12 md:py-20">
        <h2 className="mb-8 text-3xl font-bold tracking-tight">Lab projects</h2>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {lab.map((repo) => {
            const details = verifiedDeployments[repo.name];
            const title = details?.title ?? repo.name.replace(/[-_]+/g, " ");
            const screenshot = details?.screenshot ?? repo.screenshot;
            const description = details?.description || repo.description || "Explore the project repository for details and documentation.";

            return (
              <article key={repo.name} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-card">
                <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-[#263c3e] via-[#141e22] to-[#101116]">
                  {screenshot ? (
                    <img src={screenshot} alt={`${title} project screenshot`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
                  ) : (
                    <FlaskConical aria-hidden="true" className="size-10 text-primary" strokeWidth={1.3} />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary">Lab</span>
                  <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{description}</p>
                  <div className="mt-auto flex flex-wrap gap-x-5 gap-y-3 pt-6 text-xs font-semibold uppercase tracking-widest">
                    <a href={details?.repositoryUrl ?? repo.html_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-primary hover:text-white">
                      View on GitHub <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                    {details && (
                      <a href={details.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-primary hover:text-white">
                        Live site <ArrowUpRight aria-hidden="true" className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
