import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import type { ReactNode } from "react";

export const metadata: Metadata = pageMetadata({
  title: "Studio Services",
  description: "AI agents, workflow automation, websites, SaaS products and business systems built by Alphacentauric Studio for clients worldwide, quoted in USD.",
  path: "/services",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
