import type { Metadata } from "next";
import { localeHref, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { siteConfig } from "./site";

const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name} — ${siteConfig.brandMeaning}`,
};

interface PageMetadataOptions {
  locale: Locale;
  /** Locale-independent route, e.g. "/products" or "/products/fukan". */
  path: string;
  /** String for `Page — blxnkl1`, or `{ absolute }` when the template would repeat the brand. */
  title: Metadata["title"];
  description: string;
}

function plainTitle(title: Metadata["title"]): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object" && "absolute" in title) return title.absolute;
  return siteConfig.name;
}

/**
 * Per-page metadata with canonical URL, English/Persian hreflang (plus
 * x-default) and Open Graph / Twitter cards. `metadataBase` lives in the root
 * layouts, so relative URLs here resolve against the production domain.
 */
export function pageMetadata({ locale, path, title, description }: PageMetadataOptions): Metadata {
  const url = localeHref(locale, path);
  const en = localeHref("en", path);
  const fa = localeHref("fa", path);
  const titleText = plainTitle(title);

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en,
        fa,
        "x-default": en,
      },
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      url,
      title: titleText,
      description,
      locale: locale === "fa" ? "fa_IR" : "en_US",
      alternateLocale: locale === "fa" ? "en_US" : "fa_IR",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: titleText,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** Root-layout defaults shared by both locales. */
export function baseMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  const url = localeHref(locale, "/");

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name} — ${siteConfig.brandMeaning}`,
      template: `%s — ${siteConfig.name}`,
    },
    description: dict.meta.description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    category: "technology",
    keywords:
      locale === "fa"
        ? ["blxnkl1", "بلنک نخست", "گروه فناوری مستقل", "نرم‌افزار", "پژوهش", "بازی", "امنیت"]
        : ["blxnkl1", "Blank the First", "independent technology group", "software", "research", "games", "security"],
    alternates: {
      canonical: url,
      languages: {
        en: localeHref("en", "/"),
        fa: localeHref("fa", "/"),
        "x-default": localeHref("en", "/"),
      },
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      url,
      title: `${siteConfig.name} — ${siteConfig.brandMeaning}`,
      description: dict.meta.description,
      locale: locale === "fa" ? "fa_IR" : "en_US",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} — ${siteConfig.brandMeaning}`,
      description: dict.meta.description,
      images: [OG_IMAGE.url],
    },
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    robots: { index: true, follow: true },
  };
}

/** JSON-LD organisation graph, injected once per page. */
export function organisationJsonLd(locale: Locale) {
  const dict = getDictionary(locale);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    alternateName: siteConfig.brandMeaning,
    url: siteConfig.url,
    description: dict.meta.description,
    sameAs: [siteConfig.github],
  };
}
