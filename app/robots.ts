import type { MetadataRoute } from "next";

const privatePaths = ["/api/", "/dashboard", "/profile", "/payment", "/order-success"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      { userAgent: ["GPTBot", "OAI-SearchBot", "PerplexityBot", "Google-Extended", "ClaudeBot"], allow: "/", disallow: privatePaths },
    ],
    sitemap: "https://www.goamoments.com/sitemap.xml",
  };
}