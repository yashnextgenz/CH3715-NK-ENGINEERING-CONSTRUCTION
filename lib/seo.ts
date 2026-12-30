import type { Metadata } from "next";
import { questions } from "@/data/questions";
import { services } from "@/data/services";
import { site } from "@/data/site";

function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL)
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();

if (process.env.NODE_ENV === "production" && siteUrl.includes("//localhost"))
  console.warn(
    "NEXT_PUBLIC_SITE_URL is not set: search engines and link previews will be given localhost addresses.",
  );

export function pageMetadata({
  title,
  description,
  path,
  noIndex,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const image = {
    url: "/og.jpg",
    width: 1200,
    height: 630,
    alt: `${site.name}, Namakkal`,
  };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: "en_IN",
      type: "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Contains confirmed company details only. */
export const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  "@id": `${siteUrl}/#business`,
  name: site.name,
  description: site.description,
  url: siteUrl,
  image: `${siteUrl}/og.jpg`,
  logo: `${siteUrl}/icon.svg`,
  email: site.email,
  telephone: site.phone.e164,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: "IN",
  },
  areaServed: { "@type": "City", name: site.address.city },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Construction and civil engineering services",
    itemListElement: services.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.summary,
        url: `${siteUrl}/services#${service.slug}`,
      },
    })),
  },
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: siteUrl,
  publisher: { "@id": `${siteUrl}/#business` },
};

export function breadcrumbJsonLd(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name, item: `${siteUrl}${path}` },
    ],
  };
}

/** The questions shown on the contact page. */
export const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: questions.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};
