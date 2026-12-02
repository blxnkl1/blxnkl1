import type { CinematicBoundary, TransitionDirection } from "./types";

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

/** Live measurement context (read once per measurement pass). */
export interface BoundaryGeometryEnv {
  scrollY: number;
  viewportHeight: number;
  maxScroll: number;
}

/** The document normal-flow element that renders a pinned stage. */
const STAGE_SELECTOR = "[data-narrative-stage]";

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

function isFinitePositive(v: number): boolean {
  return Number.isFinite(v) && v > 0;
}

function docTop(el: Element, scrollY: number): number {
  return el.getBoundingClientRect().top + scrollY;
}

/**
 * Measure a section's sticky stage (if any). Stickiness is read from computed
 * style rather than from a class name so the geometry cannot drift from CSS.
 */
function stageMetrics(el: HTMLElement): { pinned: boolean; stageHeight: number } {
  const stage = el.querySelector<HTMLElement>(`:scope > ${STAGE_SELECTOR}`);
  if (!stage) return { pinned: false, stageHeight: 0 };
  let position = "";
  try {
    position = getComputedStyle(stage).position;
  } catch {
    position = "";
  }
  if (position !== "sticky") return { pinned: false, stageHeight: 0 };
  const rect = stage.getBoundingClientRect();
  return { pinned: true, stageHeight: isFinitePositive(rect.height) ? rect.height : 0 };
}

/**
 * Resolve ONE boundary against the live DOM. Returns `null` when the sections
 * are missing or the measured anchors are inconsistent (invalid measurement ⇒
 * the caller must fall back to normal scrolling, never to stale coordinates).
 */
export function measureBoundary(boundary: CinematicBoundary, env: BoundaryGeometryEnv): MeasuredBoundary | null {
  if (typeof document === "undefined" || typeof window === "undefined") return null;
  const fromEl = document.getElementById(boundary.from);
  const toEl = document.getElementById(boundary.to);
  if (!fromEl || !toEl) return null;

  const { scrollY, viewportHeight } = env;
  try {
    const rootStyle = getComputedStyle(document.documentElement);
    const scrollPaddingTop = parseFloat(rootStyle.scrollPaddingTop) || 0;

    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    if (!isFinitePositive(fromRect.height) || !isFinitePositive(toRect.height)) return null;

    const fromTop = fromRect.top + scrollY;
    const toTop = toRect.top + scrollY - scrollPaddingTop - (parseFloat(getComputedStyle(toEl).scrollMarginTop) || 0);

    const fromStage = stageMetrics(fromEl);
    const toStage = stageMetrics(toEl);

    const fromTravel = fromStage.pinned ? Math.max(0, fromRect.height - fromStage.stageHeight) : 0;
    const toTravel = toStage.pinned ? Math.max(0, toRect.height - toStage.stageHeight) : 0;

    // Source release point: for a pinned section its stage stops being pinned;
    // for a plain panel, the scroll at which the whole panel is on screen.
    const handoff = fromStage.pinned
      ? fromTop + fromTravel
      : fromTop + Math.max(0, fromRect.height - Math.max(1, viewportHeight));

    // Target content-visible entry (downward destination).
    const entry = toTop + toTravel * CONTENT_ENTRY_PROGRESS;

    // Symmetric return anchor: the same distance inside `from` measured from
    // its far edge (upward destination).
    const returnTo = fromStage.pinned
      ? fromTop + fromTravel * (1 - CONTENT_ENTRY_PROGRESS)
      : handoff;

    // First content element of a panel target, used to keep the indicator out
    // of the target's content. Pinned targets are empty at their opening, so
    // no constraint is needed there.
    const firstContent = toStage.pinned ? null : (toEl.firstElementChild as HTMLElement | null);
    const toContentTop = firstContent ? docTop(firstContent, scrollY) : null;

    const valid =
      Number.isFinite(fromTop) &&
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
      fromHeight: fromRect.height,
      fromStageHeight: fromStage.stageHeight,
      fromPinned: fromStage.pinned,
      fromTravel,
      toTop,
      toHeight: toRect.height,
      toStageHeight: toStage.stageHeight,
      toPinned: toStage.pinned,
      toTravel,
      handoff,
      entry,
      returnTo,
      toContentTop,
      valid: true,
    };
  } catch {
    return null;
  }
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
