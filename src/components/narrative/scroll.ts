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

/** Whether the current viewport is a mobile / touch layout. */
export function isMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth <= MOBILE_BREAKPOINT_PX) return true;
  if (typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia("(pointer: coarse)").matches;
  } catch {
    return false;
  }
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
