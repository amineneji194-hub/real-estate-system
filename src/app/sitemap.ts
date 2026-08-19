import type { MetadataRoute } from "next";

import { SITE_URL } from "./layout";

export default function sitemap(): MetadataRoute.Sitemap {
  const maintenant = new Date();

  return [
    { url: SITE_URL, lastModified: maintenant, changeFrequency: "monthly", priority: 1 },
    {
      url: `${SITE_URL}/reservation`,
      lastModified: maintenant,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
