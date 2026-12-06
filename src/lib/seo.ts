import type { Metadata } from "next";

const SITE_NAME = "Alphacentauric Studio";

interface PageSeo {
  title: string;
  description: string;
  /** Path of the page, e.g. "/shop". Used for the canonical URL and og:url. */
  path: string;
  /** Optional page-specific share image; defaults to app/opengraph-image. */
  image?: string;
  type?: "website" | "article";
}

/**
 * Per-page metadata with a canonical URL and matching Open Graph / Twitter
 * tags. Next.js replaces (not merges) a parent's `openGraph` object, so every
 * field is set here to keep site name, locale and type on each page.
 */
export function pageMetadata({ title, description, path, image, type = "website" }: PageSeo): Metadata {
  const shareTitle = `${title} | ${SITE_NAME}`;
  // A page that sets its own openGraph object no longer inherits the root
  // opengraph-image, so point at the generated card explicitly.
  const ogImages = [image ?? { url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME }];
  const twitterImages = [image ?? "/twitter-image"];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, locale: "en_US", siteName: SITE_NAME, url: path, title: shareTitle, description, images: ogImages },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: twitterImages },
  };
}
