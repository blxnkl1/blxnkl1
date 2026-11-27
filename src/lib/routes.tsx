import type { ReactElement } from "react";
import AboutView from "@/components/views/AboutView";
import DivisionView from "@/components/views/DivisionView";
import HomeView from "@/components/views/HomeView";
import ProductView from "@/components/views/ProductView";
import ProductsView from "@/components/views/ProductsView";
import ProjectsView from "@/components/views/ProjectsView";
import UpdatesView from "@/components/views/UpdatesView";
import { divisions } from "@/content/divisions";
import { products } from "@/content/products";
import { staticSegments } from "@/content/routes";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";

export interface LocaleRoute {
  /** Locale-independent path, e.g. "/products/fukan". */
  path: string;
  title: string | { absolute: string };
  description: string;
  element: ReactElement;
}

/**
 * Resolves a locale-independent segment list to a view + metadata.
 * Returns null for unknown paths so the route can 404.
 */
export function resolveRoute(locale: Locale, segments: string[]): LocaleRoute | null {
  const dict = getDictionary(locale);
  const key = segments.join("/");

  if (key === "") {
    return {
      path: "/",
      title: { absolute: `${dict.meta.brandTitle} — ${dict.meta.siteName}` },
      description: dict.meta.description,
      element: <HomeView locale={locale} />,
    };
  }

  const division = divisions.find((item) => item.id === key);
  if (division) {
    return {
      path: division.path,
      title: { absolute: division.name },
      description: division.description[locale],
      element: <DivisionView locale={locale} divisionId={division.id} />,
    };
  }

  if (key === "products") {
    return {
      path: "/products",
      title: dict.productsPage.title,
      description: dict.productsPage.description,
      element: <ProductsView locale={locale} />,
    };
  }

  if (segments.length === 2 && segments[0] === "products") {
    const product = products.find((item) => item.slug === segments[1]);
    if (product) {
      return {
        path: `/products/${product.slug}`,
        title: product.name,
        description: product.summary[locale],
        element: <ProductView locale={locale} slug={product.slug} />,
      };
    }
    return null;
  }

  if (key === "projects") {
    return {
      path: "/projects",
      title: dict.projectsPage.title,
      description: dict.projectsPage.description,
      element: <ProjectsView locale={locale} />,
    };
  }

  if (key === "about") {
    return {
      path: "/about",
      title: dict.aboutPage.title,
      description: dict.aboutPage.intro,
      element: <AboutView locale={locale} />,
    };
  }

  if (key === "updates") {
    return {
      path: "/updates",
      title: dict.updatesPage.title,
      description: dict.updatesPage.description,
      element: <UpdatesView locale={locale} />,
    };
  }

  return null;
}

/** Params for generateStaticParams (optional catch-all: [] is the home page). */
export function routeParams(): { slug: string[] }[] {
  return staticSegments.map((segments) => ({ slug: segments }));
}

/** Absolute-path helper used by the sitemap. */
export function routeHref(locale: Locale, segments: string[]): string {
  return localeHref(locale, segments.length === 0 ? "/" : `/${segments.join("/")}`);
}
