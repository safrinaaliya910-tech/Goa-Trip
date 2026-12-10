import type { MetadataRoute } from "next";

const privatePaths = ["/api/", "/dashboard", "/profile", "/payment", "/order-success"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      {
        userAgent: ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Claude-User"],
        allow: "/",
        disallow: privatePaths,
      },
    ],
    sitemap: "https://www.goamoments.com/sitemap.xml",
  };
}