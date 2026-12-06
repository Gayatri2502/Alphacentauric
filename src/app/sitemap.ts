import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/url";

const publicPages = [
  "/",
  "/about-new",
  "/our-goal",
  "/services",
  "/projects",
  "/skills",
  "/experiments",
  "/shop",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
