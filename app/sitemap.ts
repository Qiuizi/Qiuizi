import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { registry, repoHref } from "@/lib/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(registry.generatedAt);
  return [
    {
      url: site.url,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    ...registry.repos.map((r) => ({
      url: `${site.url}${repoHref(r)}`,
      lastModified: new Date(r.pushedAt),
      changeFrequency: "weekly" as const,
      priority: r.tier === "flagship" ? 0.8 : 0.4,
    })),
  ];
}