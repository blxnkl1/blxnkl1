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
