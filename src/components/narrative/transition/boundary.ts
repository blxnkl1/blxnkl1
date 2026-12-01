import type { CinematicBoundary, TransitionDirection } from "./types";

/**
 * Shared boundary detection + geometry for cinematic transitions.
 *
 * SINGLE SOURCE OF TRUTH for both:
 *   - the transition indicator (`syncIndicator`), and
 *   - the transition controller / trigger validation (`trigger`),
 * so the indicator can never diverge from what the controller will actually do.
 *
 * All geometry is in *document scroll coordinates* (scroll-invariant), measured
 * against the live DOM (`getBoundingClientRect` + `window.scrollY`, honouring
 * `scroll-margin-top` / root `scroll-padding-top`, clamped to the real maximum
 * scroll). `offsetTop` is never trusted, sticky sections + extended wrappers
 * are accounted for, and viewport height is read live.
 */

/** px tolerance when comparing against a measured section edge. */
export const EDGE_EPS = 4;
/** px tolerance for "already at the destination". */
export const ARRIVE_EPS = 2;
/** How far into `to` (fraction of viewport) the "go back" trigger stays armed. */
export const UP_LEAD_RATIO = 0.4;
export const UP_LEAD_MIN = 160;
export const UP_LEAD_MAX = 420;

/* ---- normalized transition progress phase distribution (single authority) ---- */

/** Normalized scroll progress `p` where particle convergence completes. */
export const TRANSITION_CONVERGE_END = 0.3;
/** Normalized scroll progress `p` where particle dispersion begins. */
export const TRANSITION_FLOW_END = 0.7;
/** Normalized scroll progress `p` at destination (transition complete). */
export const TRANSITION_COMPLETE = 1;
/** Progress tolerance treating `p` as 1. */
export const PROGRESS_EPS = 1e-4;

/** A cinematic boundary resolved against the live document. */
export interface MeasuredBoundary extends CinematicBoundary {
  /** document top of `from`. */
  fromTop: number;
  /** scrollY where `from`'s bottom reaches viewport bottom (pinned stage ends). */
  fromEnd: number;
  /** scrollY where `to`'s top reaches viewport top (pinned stage pinned = arrival). */
  toStart: number;
  /** how far into `to` the upward affordance stays armed. */
  upLead: number;
}

export interface ArmedBoundary {
  id: string;
  direction: TransitionDirection;
}

export function clampScroll(v: number, max: number): number {
  return Math.max(0, Math.min(max, v));
}

/**
 * Resolve the single armed boundary for a scroll position, in EITHER direction.
 * Pure + scroll-position only (no history, no consumed flag, no stale state).
 *
 *   downward zone: [fromEnd - eps, toStart - eps)
 *   upward zone:   [toStart + eps, toStart + upLead]
 */
export function resolveArmed(boundaries: readonly MeasuredBoundary[], scrollY: number): ArmedBoundary | null {
  for (const b of boundaries) {
    if (scrollY >= b.fromTop - EDGE_EPS && scrollY >= b.fromEnd - EDGE_EPS && scrollY < b.toStart - ARRIVE_EPS) {
      return { id: b.id, direction: 1 };
    }
    if (scrollY >= b.toStart + ARRIVE_EPS && scrollY <= b.toStart + b.upLead) {
      return { id: b.id, direction: -1 };
    }
  }
  return null;
}

/** Whether the viewport is on a valid side of `b` to travel in `direction`. */
export function isBoundarySide(b: MeasuredBoundary, scrollY: number, direction: TransitionDirection): boolean {
  if (direction === 1) {
    return scrollY >= b.fromTop - EDGE_EPS && scrollY < b.toStart - ARRIVE_EPS;
  }
  return scrollY > b.fromEnd + ARRIVE_EPS && scrollY <= b.toStart + b.upLead;
}

/**
 * Exact scroll destination for a boundary + direction, from measured geometry.
 * down → `to` pinned at top (`toStart`); up → `from` pinned at end (`fromEnd`);
 * clamped to the real scrollable range. Never `offsetTop`.
 */
export function destinationFor(boundary: MeasuredBoundary, direction: TransitionDirection, maxScroll: number): number {
  const raw = direction === 1 ? boundary.toStart : boundary.fromEnd;
  return clampScroll(raw, maxScroll);
}

/** The chapter/section that must be active at completion. */
export function targetChapterIdFor(boundary: CinematicBoundary, direction: TransitionDirection): string {
  return direction === 1 ? boundary.to : boundary.from;
}
