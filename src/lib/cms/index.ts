import { localProvider } from "./providers/local";
import { createDirectusProvider } from "./providers/directus";
import type { UpdatesProvider, UpdatesResult } from "./types";

/**
 * Provider selection. Directus is used only when both env vars are present at
 * build time; otherwise the repository provider ships, so `npm run build` never
 * depends on a CMS being reachable.
 */
export function getUpdatesProvider(): UpdatesProvider {
  const url = process.env.DIRECTUS_URL;
  const token = process.env.DIRECTUS_TOKEN;

  if (url && token) {
    return createDirectusProvider({ url, token });
  }
  return localProvider;
}

/** Published updates, newest first, normalised across providers. */
export async function getUpdates(limit?: number): Promise<UpdatesResult> {
  const provider = getUpdatesProvider();

  try {
    const entries = await provider.fetchUpdates();
    const sorted = [...entries].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    return { entries: limit ? sorted.slice(0, limit) : sorted, provider: provider.id, fellBack: false };
  } catch (error) {
    console.warn(`[cms] ${provider.label} failed, using repository fallback:`, error);
    const entries = await localProvider.fetchUpdates();
    const sorted = [...entries].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    return { entries: limit ? sorted.slice(0, limit) : sorted, provider: "local", fellBack: true };
  }
}
