import type { Metadata } from "next";
import { STORE_CONFIG, getFullAddress } from "./site-config";
import type { LabReportCOA, Product } from "./types";

export function buildMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  image?: string;
}): Metadata {
  const canonicalUrl = `${STORE_CONFIG.url}${opts.path === "/" ? "" : opts.path}`;
  const ogImage = opts.image
    ? opts.image.startsWith("http")
      ? opts.image
      : `${STORE_CONFIG.url}${opts.image}`
    : `${STORE_CONFIG.url}/opengraph-image`;

  return {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: opts.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: STORE_CONFIG.name,
      url: canonicalUrl,
      title: opts.title,
      description: opts.description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: opts.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [ogImage],
    },
  };
}

export function buildStoreJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${STORE_CONFIG.url}#store`,
    name: STORE_CONFIG.name,
    url: STORE_CONFIG.url,
    image: `${STORE_CONFIG.url}/opengraph-image`,
    logo: `${STORE_CONFIG.url}/logo.png`,
    telephone: STORE_CONFIG.phoneSchema,
    email: STORE_CONFIG.email,
    priceRange: STORE_CONFIG.priceRange,
    hasMap: STORE_CONFIG.googleMapsUrl,
    sameAs: [STORE_CONFIG.googleReviewUrl],
    description:
      "Lab-tested hemp-derived edibles, sparkling drinks, botanical hemp, and curated accessories for adults 21+ at 4518 Walzem Rd, San Antonio, TX 78218. Order ahead for pickup and pay in store.",
    address: {
      "@type": "PostalAddress",
      streetAddress: STORE_CONFIG.unit
        ? `${STORE_CONFIG.street}, ${STORE_CONFIG.unit}`
        : STORE_CONFIG.street,
      addressLocality: STORE_CONFIG.city,
      addressRegion: STORE_CONFIG.state,
      postalCode: STORE_CONFIG.postalCode,
      addressCountry: STORE_CONFIG.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: STORE_CONFIG.geo.lat,
      longitude: STORE_CONFIG.geo.lng,
    },
    areaServed: [
      { "@type": "City", name: "San Antonio" },
      { "@type": "City", name: "Windcrest" },
      { "@type": "AdministrativeArea", name: "Northeast San Antonio" },
      { "@type": "PostalAddress", postalCode: "78218", addressCountry: "US" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "10:00",
        closes: "22:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday"],
        opens: "12:00",
        closes: "18:00",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: STORE_CONFIG.googleRating,
      reviewCount: 48,
      bestRating: 5,
      worstRating: 1,
    },
  };
}

export function buildMenuItemListJsonLd(products: Product[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "TRX Hemp Co. Live San Antonio Menu",
    url: `${STORE_CONFIG.url}/menu`,
    numberOfItems: products.length,
    itemListElement: products.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${STORE_CONFIG.url}/menu/${p.slug}`,
      name: p.name,
    })),
  };
}

export function buildProductJsonLd(product: Product, coa?: LabReportCOA | null) {
  const prices = product.variants.map((v) => v.priceCents / 100);
  const lowPrice = Math.min(...prices).toFixed(2);
  const highPrice = Math.max(...prices).toFixed(2);
  const inStock = product.variants.some((v) => v.stockQty > 0);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.description,
    image: `${STORE_CONFIG.url}${product.image}`,
    sku: product.variants[0]?.sku,
    url: `${STORE_CONFIG.url}/menu/${product.slug}`,
    additionalProperty: coa
      ? [
          {
            "@type": "PropertyValue",
            name: "COA Batch ID",
            value: coa.batchId,
          },
          {
            "@type": "PropertyValue",
            name: "Accredited Lab",
            value: coa.labName,
          },
        ]
      : undefined,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice,
      highPrice,
      offerCount: product.variants.length,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${STORE_CONFIG.url}/menu/${product.slug}`,
      availableAtOrFrom: {
        "@type": "Place",
        name: STORE_CONFIG.name,
        address: getFullAddress(),
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      item: `${STORE_CONFIG.url}${it.path === "/" ? "" : it.path}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}
