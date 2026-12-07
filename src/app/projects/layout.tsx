import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Projects",
    description: "Client work and products built by Alphacentauric Studio: AI agents, sales and operations dashboards, booking sites and business apps.",
    path: "/projects",
  }),
  // A plain string title here would drop the site-wide "%s | Alphacentauric
  // Studio" template for the case-study pages below, so restate it.
  title: { default: "Projects", template: "%s | Alphacentauric Studio" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
