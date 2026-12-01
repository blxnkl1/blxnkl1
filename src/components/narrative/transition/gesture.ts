/**
 * Gesture classification for cinematic transitions. Pure + testable.
 *
 * Requirement: ONE intentional downward scroll gesture triggers; rapid repeats
 * are swallowed by the caller's lock; small movements are ignored; touch starts
 * before the indicator appears must not accidentally trigger.
 */

/** Wheel `deltaY` below this magnitude is noise. */
export const WHEEL_MIN_DELTA = 4;
/** Downward wheel considered an intentional scroll. */
export const WHEEL_INTENT_DELTA = 12;

/** Minimum swipe distance (px) on touch to count as intentional scroll. */
export const SWIPE_MIN_DISTANCE = 28;
/** Maximum swipe duration (ms) to count as a gesture, not a drag. */
export const SWIPE_MAX_DURATION_MS = 1000;
/** Minimum swipe speed (px/ms) — rejects slow drags that are just scrolling. */
export const SWIPE_MIN_VELOCITY = 0.14;
/** Small touch movements below this are ignored (no accidental triggering). */
export const TOUCH_SLOP = 10;

/** Horizontal vs vertical dominance guard. */
const AXIS_BIAS = 1.2;

/** Wheel event → is it an intentional *downward* scroll? */
export function isDownwardWheel(deltaY: number, deltaX = 0): boolean {
  if (deltaY < WHEEL_INTENT_DELTA) return false;
  if (Math.abs(deltaX) > Math.abs(deltaY) * AXIS_BIAS) return false; // horizontal scroll
  return true;
}

/** Wheel event → is it an intentional *upward* scroll? (for completeness) */
export function isUpwardWheel(deltaY: number, deltaX = 0): boolean {
  if (deltaY > -WHEEL_INTENT_DELTA) return false;
  if (Math.abs(deltaX) > Math.abs(deltaY) * AXIS_BIAS) return false;
  return true;
}

export interface SwipeInput {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  /** ms between touchstart and touchend. */
  durationMs: number;
}

/**
 * Touch swipe → downward scroll intent (finger moves up). Requires minimum
 * distance + duration cap + vertical dominance + slop; ignores small moves.
 */
export function isDownwardSwipe(input: SwipeInput): boolean {
  const dy = input.startY - input.endY; // finger up = scroll down
  const dx = input.startX - input.endX;
  if (Math.abs(dy) < TOUCH_SLOP) return false;
  if (dy < SWIPE_MIN_DISTANCE) return false;
  if (input.durationMs > SWIPE_MAX_DURATION_MS) return false;
  if (dy / Math.max(1, input.durationMs) < SWIPE_MIN_VELOCITY) return false; // slow drag
  if (Math.abs(dx) > Math.abs(dy) * AXIS_BIAS) return false; // horizontal swipe
  return true;
}

/**
 * Touch swipe → upward scroll intent (finger moves down). Mirror of
 * `isDownwardSwipe`; same slop / duration / vertical-dominance guards.
 */
export function isUpwardSwipe(input: SwipeInput): boolean {
  const dy = input.startY - input.endY; // finger down = scroll up
  const dx = input.startX - input.endX;
  if (Math.abs(dy) < TOUCH_SLOP) return false;
  if (dy > -SWIPE_MIN_DISTANCE) return false;
  if (input.durationMs > SWIPE_MAX_DURATION_MS) return false;
  if (Math.abs(dy) / Math.max(1, input.durationMs) < SWIPE_MIN_VELOCITY) return false; // slow drag
  if (Math.abs(dx) > Math.abs(dy) * AXIS_BIAS) return false;
  return true;
}

/** Keys that mean "scroll down one step". */
export const DOWNWARD_KEYS: ReadonlySet<string> = new Set(["ArrowDown", "PageDown", "End"]);
/** Space triggers scroll-down (unless on a button, where it activates). */
export const SPACE_KEYS: ReadonlySet<string> = new Set([" ", "Spacebar", "Space"]);

export function isDownwardKey(key: string): boolean {
  return DOWNWARD_KEYS.has(key);
}

/** Keys that mean "scroll up one step". */
export const UPWARD_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "PageUp"]);

export function isUpwardKey(key: string): boolean {
  return UPWARD_KEYS.has(key);
}

/** Keys that should always be ignored (not scrolling intents). */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return false;
}
