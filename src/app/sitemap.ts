import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/url";
import { products } from "@/data/products";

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
  const productPages = products.filter((p) => !p.demo).map((p) => `/shop/${p.id}`);
  return [...publicPages, ...productPages].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
