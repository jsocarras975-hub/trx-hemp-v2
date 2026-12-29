import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/cart", "/checkout", "/orders", "/api/"],
      },
    ],
    sitemap: "https://trxhempco.com/sitemap.xml",
    host: "https://trxhempco.com",
  };
}
