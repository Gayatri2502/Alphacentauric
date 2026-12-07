import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/url";
import { products } from "@/data/products";
import { projects } from "@/data/projects";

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
  const projectPages = projects.map((p) => `/projects/${p.id}`);
  return [...publicPages, ...projectPages, ...productPages].map((path) => ({
    url: new URL(path, SITE_URL).href,
    changeFrequency: path === "/" || path === "/shop" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/shop" || path === "/services" || path === "/contact" ? 0.8 : 0.6,
  }));
}
