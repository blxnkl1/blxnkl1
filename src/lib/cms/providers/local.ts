import { repositoryUpdates } from "@/content/updates";
import type { UpdatesProvider } from "../types";

/**
 * Repository fallback provider. Always available, never throws, and is what the
 * static export ships with until a CMS is configured.
 */
export const localProvider: UpdatesProvider = {
  id: "local",
  label: "Repository (content/updates.ts)",
  async fetchUpdates() {
    return repositoryUpdates.map((entry) => ({ ...entry }));
  },
};
