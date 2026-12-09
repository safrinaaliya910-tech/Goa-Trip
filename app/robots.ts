import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/profile", "/payment", "/order-success"],
      },
    ],
    sitemap: "https://www.goamoments.com/sitemap.xml",
  };
}