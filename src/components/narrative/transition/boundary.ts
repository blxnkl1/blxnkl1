import type { CinematicBoundary, TransitionDirection } from "./types";
import type { SectionGeometry } from "../sectionGeometry";

/**
 * Shared boundary geometry + detection for cinematic transitions.
 *
 * SINGLE SOURCE OF TRUTH for both:
 *   - the transition indicator (visibility, placement, direction), and
 *   - the transition controller / trigger validation (`resolveGate`),
 * so the indicator can never advertise a boundary the controller would not use.
 *
 * GEOMETRY MODEL (measured, never inferred from names or `offsetTop`)
 * ---------------------------------------------------------------
 * The homepage is normal window scrolling plus `position: sticky` stages inside
 * extended (`100svh`-based) section wrappers. For a `top: 0` sticky stage the
 * document coordinate of a sticky stage edge is also the `scrollY` at which that
 * edge sits at the viewport top, which gives three meaningful anchors per
 * boundary:
 *
 *   fromTop    document top of the section being left.
 *   fromTravel pinned scroll distance of `from` = height − stage height.
 *   handoff    doc Y / scrollY where `from` releases control
 *              (= fromTop + fromTravel, i.e. its stage bottom reaches the
 *              viewport bottom). The transition GATE opens here.
 *   reveal     doc Y / scrollY where the target's own visual surface
 *              (`to.surfaceTop`, e.g. Section 05's glass panel edge) first
 *              enters the viewport. Only used by boundaries that declare
 *              `revealAtSurface`; see `surfaceHandoff` below.
 *   toTop      doc Y where `to`'s stage becomes pinned at the viewport top.
 *   toTravel   pinned scroll distance of `to` (0 for non-pinned panels).
 *   entry      doc Y where `to`'s content is actually visible
 *              (= toTop + CONTENT_ENTRY_PROGRESS × toTravel; `toTop` for panels).
 *              This is the DOWNWARD destination.
 *   returnTo   doc Y where `from`'s content is visible after returning
 *              (= fromTop + fromTravel × (1 − CONTENT_ENTRY_PROGRESS) for pinned
 *              sources). This is the UPWARD destination.
 *
 * Why not the section edges: a pinned stage starts and ends with intentionally
 * invisible content (the deck fades its title in from 0.04–0.14 and its caption
 * out from 0.9–0.97 of its travel). Landing on `toTop` therefore parks the
 * viewport on an empty stage — the "empty page" after a transition. `entry` and
 * `returnTo` land inside the content-visible window instead, measured from live
 * section + stage geometry on every trigger, so they stay exact across
 * viewports, orientations and font/layout changes.
 *
 * All legacy `offsetTop` / `height − innerHeight` formulas are gone: destinations
 * come from the anchors above and are validated against the real scroll range
 * (`isDestinationReachable`) instead of being silently clamped.
 */

/** px tolerance when comparing against a measured section edge. */
export const EDGE_EPS = 4;
/** px tolerance for "already at the destination". */
export const ARRIVE_EPS = 2;

/**
 * Fraction of a pinned section's scroll travel at which its staged content is
 * visible. 0.16 is past the deck title's fade-in (0.04–0.14) and, measured from
 * the far edge, still inside the caption/dot window (0.34–0.9) — so both
 * directions land on real content instead of an empty stage.
 */
export const CONTENT_ENTRY_PROGRESS = 0.16;

/* ---- indicator placement (seam-anchored, shared with navigation) ---- */

/** Gap between the measured seam and the indicator pill (px). */
export const SEAM_INDICATOR_GAP = 14;
/** Pill height + breathing room used to keep the pill clear of content (px). */
export const SEAM_PILL_CLEARANCE = 58;
/** Never place the pill above this viewport offset (below the header) (px). */
export const SEAM_SAFE_TOP = 88;
/** Never place/clamp the pill closer than this to the viewport bottom (px). */
export const SEAM_SAFE_EDGE = 96;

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
  fromHeight: number;
  fromStageHeight: number;
  fromPinned: boolean;
  /** pinned scroll travel of `from` (0 when it is not a pinned section). */
  fromTravel: number;
  /** document top of `to`. */
  toTop: number;
  toHeight: number;
  toStageHeight: number;
  toPinned: boolean;
  /** pinned scroll travel of `to` (0 for a non-pinned panel). */
  toTravel: number;
  /** doc Y / scrollY where `from` releases control (gate opens). */
  handoff: number;
  /**
   * doc Y where `to`'s visible surface edge enters the viewport bottom, when
   * the boundary is surface-anchored; `null` otherwise. Recorded so the special
   * handoff is inspectable (and self-checked) rather than implicit in `handoff`.
   */
  surfaceReveal: number | null;
  /** doc Y where `to`'s content becomes visible (downward destination). */
  entry: number;
  /** doc Y where `from`'s content is visible again (upward destination). */
  returnTo: number;
  /**
   * doc Y of the first content element of a non-pinned `to` (used to keep the
   * indicator clear of panel content); `null` for pinned targets.
   */
  toContentTop: number | null;
  /** Whether both anchors are ordered + finite (measurement validity). */
  valid: boolean;
}

/** Boundary + the directions actually travelable at the current scrollY. */
export interface BoundaryGate {
  id: string;
  boundary: MeasuredBoundary;
  canGoDown: boolean;
  canGoUp: boolean;
}

export function clampScroll(v: number, max: number): number {
  return Math.max(0, Math.min(max, v));
}

/**
 * Scroll lead (px) that makes a surface edge appear exactly when convergence
 * completes: with lead L and a remaining viewport V of travel to the surface, the
 * reveal lands at p = L / (L + V) = TRANSITION_CONVERGE_END ⇒ L = V · e / (1 − e).
 * Derived from the shared phase distribution, so the surface is always revealed
 * by the particle flow, never alongside its first frame.
 */
export function surfaceRevealLead(viewportHeight: number): number {
  const viewport = Math.max(1, viewportHeight);
  const converge = Math.min(0.9, Math.max(0.05, TRANSITION_CONVERGE_END));
  return viewport * (converge / (1 - converge));
}

function isFinitePositive(v: number): boolean {
  return Number.isFinite(v) && v > 0;
}

/**
 * Build ONE measured boundary from the SHARED section-geometry snapshot (the
 * same measurement pass that drives the progress indicator). Returns `null`
 * when the anchors are inconsistent, so the caller degrades to ordinary
 * scrolling instead of navigating stale coordinates.
 */
export function boundaryFromSections(
  boundary: CinematicBoundary,
  from: SectionGeometry,
  to: SectionGeometry,
  viewportHeight: number,
): MeasuredBoundary | null {
  if (!from || !to) return null;

  const fromTop = from.top;
  const toTop = to.targetTop;
  const fromTravel = from.travel;
  const toTravel = to.travel;

  // Source release point: for a pinned section its stage stops being pinned;
  // for a plain panel, the scroll at which the whole panel is on screen.
  const baseHandoff = from.pinned
    ? fromTop + fromTravel
    : fromTop + Math.max(0, from.height - Math.max(1, viewportHeight));

  // Surface-anchored handoff (Section 04 → 05): the gate opens a measured lead
  // before the target's own surface edge reaches the viewport bottom, so the
  // edge is still off-screen when the transition starts and is revealed by the
  // flow instead. Everything scales with the live viewport/section geometry.
  const reveal =
    boundary.revealAtSurface && Number.isFinite(to.surfaceTop)
      ? to.surfaceTop - Math.max(1, viewportHeight)
      : null;
  const handoff =
    reveal === null
      ? baseHandoff
      : clampScroll(
          Math.max(fromTop, reveal - surfaceRevealLead(viewportHeight)),
          Math.max(fromTop, reveal),
        );

  // Target content-visible entry (downward destination).
  const entry = toTop + toTravel * CONTENT_ENTRY_PROGRESS;

  // Symmetric return anchor: the same distance inside `from` measured from
  // its far edge (upward destination).
  const returnTo = from.pinned
    ? fromTop + fromTravel * (1 - CONTENT_ENTRY_PROGRESS)
    : handoff;

  const valid =
    Number.isFinite(fromTop) &&
    isFinitePositive(from.height) &&
    isFinitePositive(to.height) &&
    Number.isFinite(handoff) &&
    Number.isFinite(entry) &&
    Number.isFinite(returnTo) &&
    entry > handoff + ARRIVE_EPS &&
    returnTo <= handoff;
  // Invalid measurement ⇒ no gate ⇒ ordinary scrolling (never stale values).
  if (!valid) return null;

  return {
    ...boundary,
    fromTop,
    fromHeight: from.height,
    fromStageHeight: from.stageHeight,
    fromPinned: from.pinned,
    fromTravel,
    toTop,
    toHeight: to.height,
    toStageHeight: to.stageHeight,
    toPinned: to.pinned,
    toTravel,
    handoff,
    entry,
    returnTo,
    surfaceReveal: reveal,
    toContentTop: null,
    valid: true,
  };
}


/**
 * The single travelable gate at a scroll position, in EITHER direction.
 *
 * The gate is the measured interval between the source handoff (its stage
 * releases control) and the target entry (its content is actually visible):
 *
 *   down: [handoff − openMargin − eps, entry − eps)   approaching target content
 *   up:   (handoff + eps, entry − eps)   returning across the same boundary
 *
 * `openMarginPx` (default 0; non-zero on mobile) starts the downward gate
 * earlier. Outside this interval normal scrolling applies — no indicator, no
 * cinematic transition, and no swallowed gesture.
 */
export function resolveGate(
  boundaries: readonly MeasuredBoundary[],
  scrollY: number,
  openMarginPx = 0,
): BoundaryGate | null {
  const openMargin = Number.isFinite(openMarginPx) ? Math.max(0, openMarginPx) : 0;
  for (const boundary of boundaries) {
    const canGoDown = scrollY >= boundary.handoff - openMargin - EDGE_EPS && scrollY < boundary.entry - ARRIVE_EPS;
    const canGoUp = scrollY > boundary.handoff + ARRIVE_EPS && scrollY < boundary.entry - ARRIVE_EPS;
    if (canGoDown) {
      return { id: boundary.id, boundary, canGoDown, canGoUp };
    }
  }
  return null;
}

/* ---- mobile boundary readiness (geometry-point model) ---- */

/**
 * The ONE coordinate that counts as "this boundary is reached", per direction:
 *
 *   down  → `handoff`  the source stage has released its last frame; the next
 *                      pixel of downward travel belongs to the next section.
 *   up    → `entry`    the exact coordinate a downward transition lands on, so
 *                      the way back up is the same seam in reverse.
 *
 * Both come from measured section geometry. Neither is a threshold, an
 * accumulated distance or a scroll-delta: they are the boundary itself.
 */
export function boundaryAnchor(boundary: MeasuredBoundary, direction: TransitionDirection): number {
  return direction === 1 ? boundary.handoff : boundary.entry;
}

/** A reached boundary + the direction the user is about to travel. */
export interface BoundaryReadiness {
  id: string;
  boundary: MeasuredBoundary;
  /** Pending travel direction. */
  direction: TransitionDirection;
  /** Exact geometry anchor the viewport rests on. */
  anchor: number;
  /** Where the transition will land (`entry` down / `returnTo` up). */
  destination: number;
}

function readinessFor(
  boundary: MeasuredBoundary,
  direction: TransitionDirection,
  maxScroll: number,
): BoundaryReadiness | null {
  if (!isDestinationReachable(boundary, direction, maxScroll)) return null;
  const anchor = boundaryAnchor(boundary, direction);
  if (!Number.isFinite(anchor)) return null;
  return {
    id: boundary.id,
    boundary,
    direction,
    anchor,
    destination: destinationFor(boundary, direction, maxScroll),
  };
}

/**
 * Resolve the boundary the viewport has REACHED, in either direction.
 *
 * `previousY` is the position before the current scroll tick. A boundary is
 * reached when the viewport CROSSED its exact anchor between the two reads
 * (fast flings / coalesced scroll events land several screens past the seam in
 * one tick, so position matching alone would miss it), or when it is resting
 * on the anchor within `EDGE_EPS` (reload, resize, completion).
 *
 * `options.maxCrossDistancePx` rejects a crossing that came from a teleport
 * (menu jump, back-to-top, history restore) instead of continuous scrolling: a
 * jump lands many screens away from the seam it passed, so it never counted as
 * reaching that boundary (and must never be pulled back to it). This is a
 * provenance guard, not a gesture threshold — a real scroll tick is far smaller
 * than one screen.
 *
 * Returns the reached boundary closest to the current position. Never returns
 * a boundary whose destination cannot be reached. Callers must treat the result
 * as "READY": the anchor is where the viewport belongs until the user's next
 * directional input.
 */
export function resolveBoundaryReadiness(
  boundaries: readonly MeasuredBoundary[],
  previousY: number,
  scrollY: number,
  maxScroll: number,
  options: { allowCrossing?: boolean; maxCrossDistancePx?: number } = {},
): BoundaryReadiness | null {
  const y = Number.isFinite(scrollY) ? scrollY : 0;
  const prev = Number.isFinite(previousY) ? previousY : y;
  const allowCrossing = options.allowCrossing !== false;
  const maxCrossDistance =
    options.maxCrossDistancePx === undefined
      ? Number.POSITIVE_INFINITY
      : Math.max(0, options.maxCrossDistancePx);

  let best: BoundaryReadiness | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  const consider = (candidate: BoundaryReadiness | null) => {
    if (!candidate) return;
    const distance = Math.abs(y - candidate.anchor);
    if (distance < bestDistance - 1e-6) {
      best = candidate;
      bestDistance = distance;
    }
  };

  for (const boundary of boundaries) {
    const down = boundary.handoff;
    const up = boundary.entry;

    const crossedDown = allowCrossing && prev < down - EDGE_EPS && y >= down - EDGE_EPS;
    const crossedUp = allowCrossing && prev > up + EDGE_EPS && y <= up + EDGE_EPS;
    const restingDown = Math.abs(y - down) <= EDGE_EPS;
    const restingUp = Math.abs(y - up) <= EDGE_EPS;

    if ((crossedDown && Math.abs(y - down) <= maxCrossDistance) || restingDown) {
      consider(readinessFor(boundary, 1, maxScroll));
    }
    if ((crossedUp && Math.abs(y - up) <= maxCrossDistance) || restingUp) {
      consider(readinessFor(boundary, -1, maxScroll));
    }
  }

  return best;
}

/**
 * Whether a READY state still applies at `scrollY`: it survives travel in its
 * pending direction (the hold corrects any overshoot) and is cleared once the
 * viewport moves decisively the other way.
 */
export function readinessSurvives(readiness: BoundaryReadiness, scrollY: number): boolean {
  return (scrollY - readiness.anchor) * readiness.direction >= -EDGE_EPS;
}

/** Raw (unclamped) destination coordinate for a direction. */
export function destinationAnchor(boundary: MeasuredBoundary, direction: TransitionDirection): number {
  return direction === 1 ? boundary.entry : boundary.returnTo;
}

/** Whether the destination can actually be reached by native scrolling. */
export function isDestinationReachable(
  boundary: MeasuredBoundary,
  direction: TransitionDirection,
  maxScroll: number,
): boolean {
  const raw = destinationAnchor(boundary, direction);
  return Number.isFinite(raw) && raw >= 0 && raw <= maxScroll + 1;
}

/**
 * Exact scroll destination for a boundary + direction, from measured geometry.
 * down → target content-visible `entry`; up → source content-visible `returnTo`.
 * This is the ONLY destination formula used by the indicator, the trigger and
 * the scroll driver.
 */
export function destinationFor(
  boundary: MeasuredBoundary,
  direction: TransitionDirection,
  maxScroll: number,
): number {
  return clampScroll(destinationAnchor(boundary, direction), maxScroll);
}

/** The chapter/section that must be active at completion. */
export function targetChapterIdFor(boundary: CinematicBoundary, direction: TransitionDirection): string {
  return direction === 1 ? boundary.to : boundary.from;
}

/** Where the indicator may sit for a boundary at the current scroll. */
export interface IndicatorPlacement {
  visible: boolean;
  /** viewport px offset (top) for the pill; only meaningful when visible. */
  y: number;
}

/**
 * Anchor the indicator to the measured transition seam (`toTop`): the document
 * line where the source's stage hands over to the target's stage. The pill is
 * placed just BELOW that seam, which is always the target's empty entry band
 * (deck stages are blank before 0.04 progress; panel content starts after the
 * panel's top padding). The pill is hidden when the seam is above the header
 * band or when it would sit on the panel's first content element, so it can
 * never overlap titles, cards or descriptions.
 */
export function indicatorPlacement(
  boundary: MeasuredBoundary,
  scrollY: number,
  viewportHeight: number,
): IndicatorPlacement {
  const seam = boundary.toTop - scrollY;
  const contentTop = boundary.toContentTop === null ? null : boundary.toContentTop - scrollY;
  const maxSeam =
    contentTop === null ? viewportHeight - SEAM_SAFE_EDGE : contentTop - SEAM_PILL_CLEARANCE;
  const minSeam = SEAM_SAFE_TOP;
  if (!(seam >= minSeam) || !(seam <= maxSeam)) return { visible: false, y: 0 };
  const y = Math.min(
    Math.max(seam + SEAM_INDICATOR_GAP, minSeam),
    Math.max(minSeam, viewportHeight - SEAM_SAFE_EDGE),
  );
  return { visible: true, y };
}
