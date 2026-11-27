import type { ParticleShape } from "@/lib/particles/shapes";

/** Locale pair for any piece of editorial content. */
export type Localized<T = string> = { en: T; fa: T };

export type DivisionId = "apps" | "labs" | "games" | "sec";

/** Locked project statuses. Do not add states without owner approval. */
export type ProjectStatus = "research" | "in-development" | "beta" | "released" | "paused" | "archived";

export type ProjectType = "product" | "research" | "development" | "tool";

/**
 * `draft` = the entry is real (the name exists) but its public description,
 * status or links have not been confirmed by the owner yet. Drafts are always
 * rendered behind a visible notice and never receive invented facts.
 */
export type ReviewState = "verified" | "draft";

export interface Division {
  id: DivisionId;
  /** Two-digit index used in the UI, stable across locales. */
  index: string;
  /** Brand name — never translated. */
  name: string;
  /** Route segment without locale, e.g. "/apps". */
  path: string;
  shape: ParticleShape;
  tagline: Localized;
  description: Localized;
  focus: Localized<string[]>;
}

export interface CatalogEntry {
  slug: string;
  name: string;
  division: DivisionId;
  status: ProjectStatus;
  type: ProjectType;
  review: ReviewState;
  summary: Localized;
  tags: string[];
  featured?: boolean;
  links?: {
    website?: string;
    repository?: string;
  };
}

export type Product = CatalogEntry;
export type Project = CatalogEntry;

export type UpdateKind = "product" | "release" | "research" | "brand";

export interface UpdateEntry {
  slug: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  kind: UpdateKind;
  title: Localized;
  summary: Localized;
  /** Paragraphs of the published body. */
  body: Localized<string[]>;
  links?: { label: Localized; href: string }[];
  /** Where the entry came from, surfaced in build logs only. */
  source: "cms" | "repository";
}
