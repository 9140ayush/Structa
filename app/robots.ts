import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/pricing", "/explorer"],
      disallow: ["/dashboard", "/repos", "/admin", "/settings", "/api"],
    },
    sitemap: "https://structa-blush.vercel.app/sitemap.xml",
  };
}
