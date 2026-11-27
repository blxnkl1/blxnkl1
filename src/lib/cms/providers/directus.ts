import type { UpdateEntry, UpdateKind } from "@/content/types";
import type { UpdatesProvider } from "../types";

/**
 * Directus REST adapter (self-hostable, open source, REST + GraphQL).
 *
 * Chosen because it is the only candidate that satisfies every constraint:
 * self-hosting, Docker-friendly, no mandatory subscription, bilingual fields,
 * draft/publish workflow, and a plain REST endpoint that a static build can
 * query at build time (no SDK dependency).
 *
 * Required Directus collection `updates`:
 *   slug             string (unique)
 *   status           string  "draft" | "published"   ← only "published" is fetched
 *   date             date
 *   kind             string  "product" | "release" | "research" | "brand"
 *   title_en         string
 *   title_fa         string
 *   summary_en       string
 *   summary_fa       string
 *   body_en          text   (paragraphs separated by a blank line)
 *   body_fa          text
 *   link_url         string (optional)
 *   link_label_en    string (optional)
 *   link_label_fa    string (optional)
 *
 * Env vars: DIRECTUS_URL, DIRECTUS_TOKEN (build-time only — the static site has
 * no runtime server, so the token never reaches the browser).
 */

const FIELDS = [
  "slug",
  "date",
  "kind",
  "title_en",
  "title_fa",
  "summary_en",
  "summary_fa",
  "body_en",
  "body_fa",
  "link_url",
  "link_label_en",
  "link_label_fa",
].join(",");

interface DirectusUpdateRow {
  slug?: string;
  date?: string;
  kind?: string;
  title_en?: string;
  title_fa?: string;
  summary_en?: string;
  summary_fa?: string;
  body_en?: string;
  body_fa?: string;
  link_url?: string;
  link_label_en?: string;
  link_label_fa?: string;
}

const kinds: UpdateKind[] = ["product", "release", "research", "brand"];

function paragraphs(value?: string): string[] {
  if (!value) return [];
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function mapRow(row: DirectusUpdateRow): UpdateEntry | null {
  if (!row.slug || !row.date) return null;
  const kind = kinds.includes(row.kind as UpdateKind) ? (row.kind as UpdateKind) : "brand";
  const links =
    row.link_url && (row.link_label_en || row.link_label_fa)
      ? [
          {
            label: {
              en: row.link_label_en ?? row.link_url,
              fa: row.link_label_fa ?? row.link_label_en ?? row.link_url,
            },
            href: row.link_url,
          },
        ]
      : undefined;

  return {
    slug: row.slug,
    date: row.date.slice(0, 10),
    kind,
    source: "cms",
    title: { en: row.title_en ?? row.slug, fa: row.title_fa ?? row.title_en ?? row.slug },
    summary: { en: row.summary_en ?? "", fa: row.summary_fa ?? row.summary_en ?? "" },
    body: { en: paragraphs(row.body_en), fa: paragraphs(row.body_fa ?? row.body_en) },
    links,
  };
}

export function createDirectusProvider(config: { url: string; token: string }): UpdatesProvider {
  const base = config.url.replace(/\/+$/, "");

  return {
    id: "directus",
    label: `Directus (${base})`,
    async fetchUpdates() {
      const endpoint = new URL(`${base}/items/updates`);
      endpoint.searchParams.set("filter[status][_eq]", "published");
      endpoint.searchParams.set("sort", "-date");
      endpoint.searchParams.set("limit", "-1");
      endpoint.searchParams.set("fields", FIELDS);

      const response = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${config.token}`, Accept: "application/json" },
        // Content is immutable per build; the export has no server to revalidate.
        cache: "force-cache",
      });

      if (!response.ok) {
        throw new Error(`Directus request failed: ${response.status} ${response.statusText}`);
      }

      const payload = (await response.json()) as { data?: DirectusUpdateRow[] };
      if (!Array.isArray(payload.data)) return [];

      return payload.data
        .map(mapRow)
        .filter((entry): entry is UpdateEntry => entry !== null);
    },
  };
}
