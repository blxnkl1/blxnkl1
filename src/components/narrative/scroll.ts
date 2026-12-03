import type { MutableRefObject } from "react";

export interface NarrativeProgress {
  /** 0..1 progress through the pinned Philosophy section. */
  philosophy: number;
  /** 0..1 progress through the pinned Divisions deck. */
  divisions: number;
  /** 0..1 progress through the pinned Projects deck. */
  projects: number;
  /** 0..1 how far the Divisions section has entered the viewport. */
  divisionsArrival: number;
  /** 0..1 how far the Finale section has entered the viewport. */
  finaleArrival: number;
  /** Raw scroll offset, used for particle parallax and sphere drift. */
  scrollY: number;
  viewportHeight: number;
  /** `performance.now()` when the loader finished; 0 until then. */
  readyAt: number;
  reducedMotion: boolean;
}

export type NarrativeProgressRef = MutableRefObject<NarrativeProgress>;

/**
 * Mobile-only refinement breakpoint. Matches the existing narrative mobile
 * CSS (`@media (max-width: 900px), (pointer: coarse)`); desktop (mouse, wide
 * viewport) is never affected.
 */
export const MOBILE_BREAKPOINT_PX = 900;

/**
 * Whether the current viewport is a mobile / touch layout.
 *
 * The coarse-pointer MediaQueryList and the viewport width are cached: this is
 * called from render loops (once per animation frame) and from scroll/gesture
 * handlers, where `matchMedia()` per call allocated a fresh MediaQueryList on
 * every frame on iOS/Android. The cache is invalidated on resize/orientation.
 */
let coarsePointerMql: MediaQueryList | null = null;
let coarsePointerMatches = false;
let cachedViewportWidth = -1;

function refreshMobileViewportCache(): void {
  if (typeof window === "undefined") return;
  cachedViewportWidth = window.innerWidth;
  if (typeof window.matchMedia === "function") {
    try {
      if (!coarsePointerMql) coarsePointerMql = window.matchMedia("(pointer: coarse)");
      coarsePointerMatches = coarsePointerMql.matches;
    } catch {
      coarsePointerMatches = false;
    }
  }
}

if (typeof window !== "undefined") {
  refreshMobileViewportCache();
  window.addEventListener("resize", refreshMobileViewportCache, { passive: true });
  window.addEventListener("orientationchange", refreshMobileViewportCache, { passive: true });
}

export function isMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth !== cachedViewportWidth) refreshMobileViewportCache();
  if (window.innerWidth <= MOBILE_BREAKPOINT_PX) return true;
  return coarsePointerMatches;
}

export function createNarrativeProgress(): NarrativeProgress {
  return {
    philosophy: 0,
    divisions: 0,
    projects: 0,
    divisionsArrival: 0,
    finaleArrival: 0,
    scrollY: 0,
    viewportHeight: 0,
    readyAt: 0,
    reducedMotion: false,
  };
}
