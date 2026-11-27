import type { MetadataRoute } from "next";
import { staticSegments } from "@/content/routes";
import { absoluteUrl, localeHref, locales } from "@/i18n/config";

/** Every route in both locales, with hreflang alternates. Static at build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return staticSegments.flatMap((segments) => {
    const path = segments.length === 0 ? "/" : `/${segments.join("/")}`;

    return locales.map((locale) => ({
      url: absoluteUrl(localeHref(locale, path)),
      lastModified,
      changeFrequency: segments.length === 0 ? ("weekly" as const) : ("monthly" as const),
      priority: segments.length === 0 ? 1 : 0.7,
      alternates: {
        languages: {
          en: absoluteUrl(localeHref("en", path)),
          fa: absoluteUrl(localeHref("fa", path)),
        },
      },
    }));
  });
}

export const dynamic = "force-static";
