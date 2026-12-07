import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import type { ReactNode } from "react";

export const metadata: Metadata = pageMetadata({
  title: "Our Goal",
  description: "The AI community Alphacentauric is building to learn about models, share experiments, and develop responsible AI tools together.",
  path: "/our-goal",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
