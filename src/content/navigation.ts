import type { Dictionary } from "@/i18n/dictionaries/en";

export interface NavItem {
  /** Key into the dictionary's `nav` object. */
  key: Extract<keyof Dictionary["nav"], "home" | "products" | "projects" | "about" | "updates">;
  /** Locale-independent path. */
  path: string;
}

/**
 * Division-centric navigation. The Divisions entry is rendered as a disclosure
 * menu listing all four divisions (see SiteHeader); updates live in the primary
 * navigation as well as the footer.
 */
export const primaryNav: NavItem[] = [
  { key: "home", path: "/" },
  { key: "products", path: "/products" },
  { key: "projects", path: "/projects" },
  { key: "about", path: "/about" },
  { key: "updates", path: "/updates" },
];

export const exploreNav: NavItem[] = [
  { key: "products", path: "/products" },
  { key: "projects", path: "/projects" },
  { key: "about", path: "/about" },
  { key: "updates", path: "/updates" },
];
