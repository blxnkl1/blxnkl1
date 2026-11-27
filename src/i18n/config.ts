/**
 * Locale configuration for the bilingual (English / Persian) static site.
 *
 * The site is exported statically, so locales cannot be negotiated with
 * middleware: English lives at the root and Persian under `/fa` (real folders
 * in src/app). Every internal URL must be produced with `localeHref` so the
 * trailing slash required by the GitHub Pages export is never lost.
 */

export const locales = ["en", "fa"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeMeta: Record<Locale, { label: string; shortLabel: string; lang: string; dir: "ltr" | "rtl"; htmlLang: string }> = {
  en: { label: "English", shortLabel: "EN", lang: "en", dir: "ltr", htmlLang: "en" },
  fa: { label: "فارسی", shortLabel: "FA", lang: "fa", dir: "rtl", htmlLang: "fa" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Locale-aware, trailing-slash-safe internal path builder. */
export function localeHref(locale: Locale, path = "/"): string {
  const clean = path.split("?")[0].split("#")[0];
  const hashIndex = path.indexOf("#");
  const queryIndex = path.indexOf("?");
  let suffix = "";
  if (queryIndex > -1) suffix = path.slice(queryIndex);
  else if (hashIndex > -1) suffix = path.slice(hashIndex);

  const normalised = clean === "" || clean === "/" ? "/" : `/${clean.replace(/^\/+|\/+$/g, "")}`;
  const localised =
    locale === defaultLocale
      ? normalised === "/"
        ? "/"
        : `${normalised}/`
      : normalised === "/"
        ? "/fa/"
        : `/fa${normalised}/`;

  return `${localised}${suffix}`;
}

/** Absolute URL of a route in a given locale (used for canonical/hreflang). */
export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}

export const siteUrl = "https://teaminfinity.ir";

/** The equivalent of the current path in the other locale. */
export function swapLocalePath(pathname: string, target: Locale): string {
  const stripped = pathname.replace(/\/+$/, "") || "/";
  const withoutLocale = stripped === "/fa" || stripped.startsWith("/fa/") ? stripped.slice(3) || "/" : stripped;
  const normalised = withoutLocale.startsWith("/") ? withoutLocale : `/${withoutLocale}`;
  if (target === "fa") {
    return normalised === "/" ? "/fa/" : `/fa${normalised.replace(/\/$/, "")}/`;
  }
  return normalised === "/" ? "/" : `${normalised.replace(/\/$/, "")}/`;
}
