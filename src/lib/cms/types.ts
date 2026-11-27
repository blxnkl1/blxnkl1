import type { UpdateEntry } from "@/content/types";

/**
 * Normalised CMS boundary.
 *
 * The frontend only ever sees `UpdateEntry` — never a provider payload. Any
 * provider (Directus today, something else tomorrow) has to implement
 * `UpdatesProvider` and map into this shape.
 */
export interface UpdatesProvider {
  readonly id: "local" | "directus";
  readonly label: string;
  /** Must return published entries only, newest first or unsorted. */
  fetchUpdates(): Promise<UpdateEntry[]>;
}

export interface UpdatesResult {
  entries: UpdateEntry[];
  provider: UpdatesProvider["id"];
  /** True when the provider failed and the repository fallback was used. */
  fellBack: boolean;
}
