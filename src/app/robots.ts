import type { MetadataRoute } from "next";

const SITE_URL = "https://estategrowth.tn";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/estimation"],
      // The product shell holds fabricated demo data and confirmation pages
      // hold submitted details — neither belongs in an index.
      disallow: ["/dashboard", "/analytics", "/rendez-vous", "/whatsapp", "/parametres", "/admin", "/merci"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
