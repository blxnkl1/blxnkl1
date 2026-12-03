import type { CinematicBoundary } from "./types";

/**
 * Applicable cinematic boundaries — SINGLE SOURCE OF TRUTH.
 *
 * Only these boundaries get the cinematic particle data-flow transition. The
 * exact same list drives:
 *   - scroll + touch gesture detection + trigger validation
 *     (`useCinematicSectionTransitions`),
 *   - particle animation (the transition controller is only ever started for a
 *     measured boundary drawn from this list),
 *   - directional navigation (each boundary is navigable in BOTH directions:
 *     downward `from` → `to` and upward `to` → `from`).
 *
 * Adding / removing an entry here enables / disables it everywhere at once; it
 * cannot diverge between indicator, gesture, particle, and navigation layers.
 * Section order and approved page structure are untouched; sections not listed
 * keep their normal scrolling and no cinematic transition.
 *
 * Homepage has 8 sections; cinematic transitions are enabled ONLY at:
 *   - Section 02 (Philosophy) → Section 03 (Divisions)
 *   - Section 03 (Divisions)  → Section 04 (Projects)
 *   - Section 04 (Projects)   → Section 05 (Research)
 * Every other boundary — including Section 01 ↔ 02, and EVERYTHING from
 * Section 05 (Research) onward (05 ↔ 06, 06 ↔ 07, 07 ↔ 08) — uses normal
 * scrolling with no particle convergence, no cinematic state.
 * The same rules apply when navigating upward.
 *
 * Per-boundary timing (`convergeMs` / `flowMs` / `disperseMs`) and a quality
 * ceiling (`maxQuality`) can be tuned per entry; nothing else varies.
 */
export const CINEMATIC_TRANSITIONS: readonly CinematicBoundary[] = [
  { id: "philosophy-divisions", from: "philosophy", to: "divisions" }, // 02 → 03
  { id: "divisions-projects", from: "divisions", to: "projects" }, // 03 → 04
  // 04 → 05 (Research). The Research glass panel is a visual boundary of its
  // own: its upper edge sits a full viewport past the Projects handoff, so a
  // handoff-anchored transition reveals it in its very first frame. This
  // boundary is measured against that surface instead (shared geometry); the
  // lead is derived from the transition's convergence phase, not tuned by hand.
  { id: "projects-research", from: "projects", to: "research", revealAtSurface: true },
];

/** Stable set of enabled boundary ids. */
export const CINEMATIC_BOUNDARY_IDS: ReadonlySet<string> = new Set(CINEMATIC_TRANSITIONS.map((b) => b.id));

/** Whether a boundary id is enabled (single source of truth). */
export function isCinematicBoundary(id: string): boolean {
  return CINEMATIC_BOUNDARY_IDS.has(id);
}

/** Whether a section participates in any enabled boundary. */
export function isCinematicSection(sectionId: string): boolean {
  return CINEMATIC_TRANSITIONS.some((b) => b.from === sectionId || b.to === sectionId);
}

/**
 * Look up the enabled boundary between two adjacent sections, in EITHER
 * direction (`from`/`to` order-insensitive). Returns `null` when the boundary
 * is not enabled. Used to place indicator slots without keeping a second,
 * divergent boundary list in components.
 */
export function findCinematicBoundary(from: string, to: string): CinematicBoundary | null {
  return (
    CINEMATIC_TRANSITIONS.find((b) => (b.from === from && b.to === to) || (b.from === to && b.to === from)) ?? null
  );
}
