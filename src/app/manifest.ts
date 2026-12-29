import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TRX Hemp Co.",
    short_name: "TRX",
    description:
      "Lab-tested hemp-derived edibles, drinks, botanicals, and accessories for in-store pickup in San Antonio. Adults 21+.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f3ee",
    theme_color: "#101d30",
    lang: "en",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
