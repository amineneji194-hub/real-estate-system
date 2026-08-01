import type { MetadataRoute } from "next";

const SITE_URL = "https://estategrowth.tn";

/** Only the public, indexable surface. The product shell is noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${SITE_URL}/estimation`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
