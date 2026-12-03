/**
 * SINGLE SOURCE OF TRUTH for narrative section geometry + progress.
 *
 * The progress indicator (dock bar, chapter, pinned-section progress, finale
 * arrival) and the cinematic section-boundary detection both read from the
 * snapshot produced here. Previously each had its own measurement pass and its
 * own definition of "progress" (`height − window.innerHeight` vs. the actual
 * sticky stage height), which drift apart as soon as the browser viewport
 * differs from the measured stage (iOS/Android collapsing browser UI). That
 * mismatch is what made a transition boundary fire early or late relative to
 * the progress indicator.
 *
 * One measurement pass = one forced layout per update, no per-frame DOM reads.
 *
 *   top        document Y of the section box
 *   targetTop  document Y a `scrollIntoView` would align to (scroll padding /
 *              margin honoured); identical to `top` on this site
 *   stage      the sticky stage, measured live (its height is authoritative,
 *              in the same units as the viewport at that moment)
 *   travel     pinned scroll distance of the section (0 when not pinned)
 *   exit       document Y at which the pinned stage releases / content ends
 *
 * PROGRESS MODEL: a pinned section is complete (1) exactly at its `exit`
 * boundary; a plain panel is complete when its bottom meets the viewport
 * bottom. Both are derived from the *measured stage*, never from innerHeight
 * for pinned sections, so `progress === 1` and "boundary reached" are the same
 * fact by construction.
 */

/*
 * Deliberately dependency-free: this module is the pure geometry/progress model
 * and is imported by the boundary self-check script, which runs outside the
 * bundler (no extension resolution).
 */
function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** The document normal-flow element that renders a pinned stage. */
export const STAGE_SELECTOR = "[data-narrative-stage]";

export interface SectionGeometry {
  id: string;
  /** Document top of the section box (raw rect). */
  top: number;
  /** Document top a scroll target would align to (scroll padding honoured). */
  targetTop: number;
  height: number;
  /** Measured sticky stage height (0 when the section is not pinned). */
  stageHeight: number;
  /**
   * Document top of the section's visible surface: the element that paints the
   * section's own background/boundary (`[data-narrative-surface]`), falling back
   * to the section box. Research's glass panel IS its section background, so
   * this is the line where its rounded upper edge enters the viewport.
   */
  surfaceTop: number;
  pinned: boolean;
  /** Pinned scroll distance (`height − stageHeight`) — 0 when not pinned. */
  travel: number;
  /** Document Y where the section's content ends / the stage releases. */
  exit: number;
}

export interface SectionGeometrySnapshot {
  sections: readonly SectionGeometry[];
  byId: ReadonlyMap<string, SectionGeometry>;
  viewportHeight: number;
  scrollY: number;
  scrollHeight: number;
  maxScroll: number;
  /** performance.now() of the measurement (diagnostics / staleness checks). */
  measuredAt: number;
}

export const EMPTY_SECTION_GEOMETRY: SectionGeometrySnapshot = {
  sections: [],
  byId: new Map(),
  viewportHeight: 0,
  scrollY: 0,
  scrollHeight: 0,
  maxScroll: 0,
  measuredAt: 0,
};

function finitePositive(v: number): boolean {
  return Number.isFinite(v) && v > 0;
}

/**
 * Read every requested section once. All bounding rects are read before any
 * computed style so the whole pass costs a single forced layout.
 */
export function measureSectionGeometry(
  ids: readonly string[],
  options: { order?: readonly string[] } = {},
): SectionGeometrySnapshot {
  if (typeof window === "undefined" || typeof document === "undefined") return EMPTY_SECTION_GEOMETRY;

  const scrollY = window.scrollY;
  const viewportHeight = Math.max(1, window.innerHeight);
  const scrollHeight = document.documentElement.scrollHeight;
  const maxScroll = Math.max(0, scrollHeight - viewportHeight);

  const found: { id: string; el: HTMLElement; stage: HTMLElement | null; surface: HTMLElement | null }[] = [];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    const surface = el.matches("[data-narrative-surface]")
      ? el
      : el.querySelector<HTMLElement>("[data-narrative-surface]");
    found.push({ id, el, stage: el.querySelector<HTMLElement>(`:scope > ${STAGE_SELECTOR}`), surface });
  }

  // Pass 1: geometry (single layout — every rect is read before any style).
  const rects = found.map((entry) => ({
    section: entry.el.getBoundingClientRect(),
    stage: entry.stage ? entry.stage.getBoundingClientRect() : null,
    surface: entry.surface ? entry.surface.getBoundingClientRect() : null,
  }));

  // Pass 2: styles (no layout thrash after all geometry is known).
  let scrollPaddingTop = 0;
  try {
    scrollPaddingTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  } catch {
    scrollPaddingTop = 0;
  }

  const sections: SectionGeometry[] = [];
  found.forEach((entry, index) => {
    const sectionRect = rects[index].section;
    const stageRect = rects[index].stage;
    if (!finitePositive(sectionRect.height)) return;

    let pinned = false;
    if (entry.stage) {
      try {
        pinned = getComputedStyle(entry.stage).position === "sticky";
      } catch {
        pinned = false;
      }
    }

    let scrollMarginTop = 0;
    try {
      scrollMarginTop = parseFloat(getComputedStyle(entry.el).scrollMarginTop) || 0;
    } catch {
      scrollMarginTop = 0;
    }

    const top = sectionRect.top + scrollY;
    const surfaceRect = rects[index].surface;
    const surfaceTop = surfaceRect ? surfaceRect.top + scrollY : top;
    const stageHeight = pinned && stageRect && finitePositive(stageRect.height) ? stageRect.height : 0;
    const travel = pinned ? Math.max(0, sectionRect.height - stageHeight) : 0;
    const exit = pinned
      ? top + travel
      : top + Math.max(0, sectionRect.height - Math.max(1, viewportHeight));

    sections.push({
      id: entry.id,
      top,
      targetTop: top - scrollPaddingTop - scrollMarginTop,
      height: sectionRect.height,
      stageHeight,
      surfaceTop,
      pinned,
      travel,
      exit,
    });
  });

  // Presentation order (reading order) is independent of DOM order.
  if (options.order) {
    const rank = new Map(options.order.map((id, index) => [id, index]));
    sections.sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  }

  const byId = new Map(sections.map((section) => [section.id, section]));

  return {
    sections,
    byId,
    viewportHeight,
    scrollY,
    scrollHeight,
    maxScroll,
    measuredAt: typeof performance !== "undefined" ? performance.now() : 0,
  };
}

/**
 * 0..1 progress through a section.
 *
 * Pinned sections: measured pinned travel, so 1 is reached exactly at `exit`
 * (the same coordinate the transition boundary uses). Panels: the section's
 * bottom meeting the viewport bottom.
 */
export function sectionProgress(
  section: SectionGeometry,
  scrollY: number,
  viewportHeight: number,
): number {
  const span = section.pinned ? section.travel : section.height - Math.max(1, viewportHeight);
  if (!(span > 0)) return scrollY >= section.top ? 1 : 0;
  return clamp01((scrollY - section.top) / span);
}

/** 0..1 arrival of a section into the viewport (bottom edge crossing). */
export function sectionArrival(
  section: SectionGeometry,
  scrollY: number,
  viewportHeight: number,
): number {
  const viewport = Math.max(1, viewportHeight);
  return clamp01((scrollY + viewport - section.top) / viewport);
}

/**
 * Index of the active chapter using the approved midpoint rule
 * (`scrollY + viewport / 2` past the section top), in reading order.
 */
export function activeSectionIndex(
  sections: readonly SectionGeometry[],
  scrollY: number,
  viewportHeight: number,
): number {
  const midpoint = scrollY + Math.max(1, viewportHeight) * 0.5;
  let current = 0;
  sections.forEach((section, index) => {
    if (midpoint >= section.top) current = index;
  });
  return current;
}

/** Active section id under the same midpoint rule, or null. */
export function activeSectionId(
  sections: readonly SectionGeometry[],
  scrollY: number,
  viewportHeight: number,
): string | null {
  const midpoint = scrollY + Math.max(1, viewportHeight) * 0.5;
  let current: string | null = null;
  for (const section of sections) {
    if (midpoint >= section.top) current = section.id;
  }
  return current;
}
