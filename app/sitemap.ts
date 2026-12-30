import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/about",
    "/services",
    "/projects",
    ...projects
      .filter((project) => !project.isSample)
      .map((project) => `/projects/${project.slug}`),
    "/contact",
    "/privacy-policy",
  ];
  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}
