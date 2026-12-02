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
export const SWIPE_MIN_DISTANCE = 24;
/**
 * Maximum swipe duration (ms). Real finger swipes are often slow and includes
 * a short pause before lift-off; the old 1 s cap rejected them. This still
 * distinguishes a swipe from a long drag parked on the screen.
 */
export const SWIPE_MAX_DURATION_MS = 1400;
/**
 * Minimum swipe speed (px/ms) — rejects a slow drag that is just scrolling.
 * Kept low on purpose: touch input is far less consistent than a mouse wheel,
 * and distance + axis dominance already guard against accidental triggers.
 */
export const SWIPE_MIN_VELOCITY = 0.06;

/** Optional per-call swipe tuning; defaults preserve desktop behavior. */
export interface SwipeTuning {
  minDistance?: number;
  minVelocity?: number;
  maxDurationMs?: number;
}
/** Small touch movements below this are ignored (no accidental triggering). */
export const TOUCH_SLOP = 8;
/**
 * Vertical travel (px) after which an intentional swipe inside a transition
 * gate may claim the gesture, so native scrolling can no longer carry the
 * viewport past the destination before `touchend` is classified.
 */
export const TOUCH_INTENT_DISTANCE = 14;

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
  /** Largest absolute vertical displacement reached during the gesture. */
  peakDistance?: number;
}

/**
 * Touch swipe → downward scroll intent (finger moves up). Requires minimum
 * distance + duration cap + vertical dominance + slop; ignores small moves.
 */
export function isDownwardSwipe(input: SwipeInput, tuning?: SwipeTuning): boolean {
  const dy = input.startY - input.endY; // finger up = scroll down
  const dx = input.startX - input.endX;
  const travel = Math.max(Math.abs(dy), input.peakDistance ?? 0);
  const minDistance = tuning?.minDistance ?? SWIPE_MIN_DISTANCE;
  const minVelocity = tuning?.minVelocity ?? SWIPE_MIN_VELOCITY;
  const maxDurationMs = tuning?.maxDurationMs ?? SWIPE_MAX_DURATION_MS;
  if (Math.abs(dy) < TOUCH_SLOP) return false;
  if (dy < minDistance) return false;
  if (input.durationMs > maxDurationMs) return false;
  if (travel / Math.max(1, input.durationMs) < minVelocity) return false; // slow drag
  if (Math.abs(dx) > Math.abs(dy) * AXIS_BIAS) return false; // horizontal swipe
  return true;
}

/**
 * Touch swipe → upward scroll intent (finger moves down). Mirror of
 * `isDownwardSwipe`; same slop / duration / vertical-dominance guards.
 */
export function isUpwardSwipe(input: SwipeInput, tuning?: SwipeTuning): boolean {
  const dy = input.startY - input.endY; // finger down = scroll up
  const dx = input.startX - input.endX;
  const travel = Math.max(Math.abs(dy), input.peakDistance ?? 0);
  const minDistance = tuning?.minDistance ?? SWIPE_MIN_DISTANCE;
  const minVelocity = tuning?.minVelocity ?? SWIPE_MIN_VELOCITY;
  const maxDurationMs = tuning?.maxDurationMs ?? SWIPE_MAX_DURATION_MS;
  if (Math.abs(dy) < TOUCH_SLOP) return false;
  if (dy > -minDistance) return false;
  if (input.durationMs > maxDurationMs) return false;
  if (travel / Math.max(1, input.durationMs) < minVelocity) return false; // slow drag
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

/**
 * Input originating from interactive controls (buttons, links, form controls,
 * labelled widgets, or anything explicitly opted out) must never start or
 * feed a section transition — those gestures belong to the control.
 */
export const INTERACTIVE_TARGET_SELECTOR = [
  "a[href]",
  "a[role='button']",
  "button",
  "input",
  "textarea",
  "select",
  "summary",
  "label",
  "[role='button']",
  "[role='link']",
  "[role='checkbox']",
  "[role='radio']",
  "[role='switch']",
  "[role='menuitem']",
  "[role='tab']",
  "[contenteditable]:not([contenteditable='false'])",
  "[data-no-transition]",
].join(", ");

/** Whether the event target sits inside an interactive control. */
export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  try {
    return target.closest(INTERACTIVE_TARGET_SELECTOR) !== null;
  } catch {
    return false;
  }
}

/**
 * True when the touch began inside an element that scrolls vertically on its
 * own (a card, a menu list, a scrollable panel). Those gestures belong to that
 * element and must never be converted into a cinematic section change.
 */
export function isScrollableTouchTarget(target: EventTarget | null): boolean {
  if (typeof window === "undefined") return false;
  let element = target instanceof Element ? target : null;
  while (element && element !== document.body && element !== document.documentElement) {
    let style: CSSStyleDeclaration;
    try {
      style = window.getComputedStyle(element);
    } catch {
      return false;
    }
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      element.scrollHeight > element.clientHeight + 1
    ) {
      return true;
    }
    element = element.parentElement;
  }
  return false;
}
