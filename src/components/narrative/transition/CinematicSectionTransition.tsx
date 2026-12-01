"use client";

/**
 * Reusable, accessible cinematic-transition indicator.
 *
 * A single fixed overlay (never part of the scroll flow), so it is reliably
 * visible at the measured transition point in BOTH directions:
 *  - downward: anchored above the dock at the bottom of the viewport;
 *  - upward:   anchored below the header at the top of the viewport.
 *
 * It is rendered ONLY for enabled boundaries (single source of truth:
 * `CINEMATIC_TRANSITIONS`); `id` must match `CinematicBoundary.id`. The parent
 * derives `active`/`direction` from the live measured boundary + scroll
 * position, so the indicator cannot get stuck in a stale "consumed" state.
 *
 * Activating it (click / Enter / Space) invokes the same transition controller
 * as one intentional scroll gesture in the armed direction.
 *
 * Light + dark theme via narrative CSS vars; reduced-motion keeps it static.
 */

import { isCinematicBoundary } from "./transitions";

export interface CinematicSectionTransitionProps {
  /** Stable boundary id (matches CinematicBoundary.id). */
  id: string;
  /** Whether this boundary's indicator should be visible. */
  active: boolean;
  /** Whether a transition is currently running. */
  transitioning: boolean;
  /** Accessible label (already localised for the current direction). */
  label: string;
  /** Trigger this boundary in the shown direction. */
  onTrigger: (id: string, direction: 1 | -1) => void;
  /** Reduced-motion: render static (no animation). */
  reducedMotion?: boolean;
  /** Currently armed direction (+1 down / -1 up). */
  direction?: 1 | -1 | null;
}

export default function CinematicSectionTransition({
  id,
  active,
  transitioning,
  label,
  onTrigger,
  reducedMotion = false,
  direction = null,
}: CinematicSectionTransitionProps) {
  // single source of truth: only enabled boundaries ever render an indicator
  if (!isCinematicBoundary(id)) return null;

  const shown = active && !transitioning && direction !== null;

  return (
    <div
      className={`narrative-transition ${shown ? "is-visible" : ""} ${direction === -1 ? "is-up" : "is-down"} ${
        reducedMotion ? "is-reduced" : ""
      }`}
      data-cinematic-transition={id}
      data-direction={direction === 1 ? "down" : direction === -1 ? "up" : undefined}
      aria-hidden={shown ? undefined : true}
    >
      <button
        type="button"
        className="narrative-transition-btn"
        aria-label={label}
        aria-hidden={shown ? undefined : true}
        tabIndex={shown ? 0 : -1}
        disabled={!shown}
        onClick={() => {
          if (direction === null) return;
          onTrigger(id, direction);
        }}
      >
        {/* minimal mouse / scroll interaction icon */}
        <span className="narrative-transition-mouse" aria-hidden="true">
          <span className="narrative-transition-wheel" />
        </span>
        {/* directional arrow (flipped by CSS when travelling upward) */}
        <span className="narrative-transition-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" focusable="false">
            <path d="M12 4v14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="narrative-transition-label">
          <span className="narrative-transition-label-full">{label}</span>
        </span>
      </button>
    </div>
  );
}
