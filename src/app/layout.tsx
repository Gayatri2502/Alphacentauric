import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/config/url";
import { OrganizationJsonLd } from "@/components/seo/OrganizationJsonLd";
import { StudioNotchHeader } from "@/components/layout/StudioNotchHeader";
import { Footer } from "@/components/layout/Footer";
import { PageTransition } from "@/components/layout/PageTransition";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_TITLE = "Alphacentauric Studio | AI Automation & Web Design";
const SITE_DESCRIPTION =
  "Alphacentauric Studio builds AI agents, workflow automation, websites, and digital tools for startups and small businesses worldwide.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Alphacentauric Studio",
  title: {
    default: SITE_TITLE,
    template: "%s | Alphacentauric Studio",
  },
  description: SITE_DESCRIPTION,
  keywords: ["AI automation agency", "AI agents", "workflow automation", "web design", "SaaS development", "LLM", "RAG", "Next.js", "Alphacentauric"],
  authors: [{ name: "Alphacentauric Studio", url: SITE_URL }],
  creator: "Alphacentauric Studio",
  publisher: "Alphacentauric Studio",
  formatDetection: { email: false, address: false, telephone: false },
  // Open Graph and Twitter images come from app/opengraph-image.tsx and
  // app/twitter-image.tsx, which Next.js attaches to every page.
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Alphacentauric Studio",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0d0c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
        <OrganizationJsonLd />
        <StudioNotchHeader>
          <PageTransition>
            <main id="main-content" className="relative">
              {children}
            </main>
            <Footer />
          </PageTransition>
        </StudioNotchHeader>
      </body>
    </html>
  );
}
