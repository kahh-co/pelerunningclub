import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";
import { getPublishedDocumentationSummaries } from "@/lib/data/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const documentation = await getPublishedDocumentationSummaries();

  return [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...documentation.map((item) => ({
      url: `${siteUrl}/dokumentasi/${item.slug}`,
      lastModified: new Date(`${item.date}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
