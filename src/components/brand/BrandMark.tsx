import { BRACKET_MARK, BRACKET_PATHS } from "./bracketGeometry";

interface BrandMarkProps {
  /** Tailwind size/colour classes, e.g. "h-9 w-9 text-primary". */
  className?: string;
  /** Adds a controlled glow (dark surfaces only). */
  glow?: boolean;
  /** Accessible name. Omit for decorative usage. */
  title?: string;
  strokeWidth?: number;
}

/**
 * The blxnkl1 symbol: a pair of square brackets drawn as an open frame.
 * Geometry is shared with the 3D finale (see bracketGeometry.ts) — never
 * redesign the glyph without owner sign-off.
 */
export default function BrandMark({ className = "h-8 w-8 text-primary", glow = false, title, strokeWidth = BRACKET_MARK.stroke }: BrandMarkProps) {
  return (
    <svg
      viewBox={`0 0 ${BRACKET_MARK.viewBox.width} ${BRACKET_MARK.viewBox.height}`}
      className={className}
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={glow ? { filter: "drop-shadow(0 0 14px color-mix(in srgb, currentColor 45%, transparent))" } : undefined}
    >
      <path d={BRACKET_PATHS.left} stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="miter" />
      <path d={BRACKET_PATHS.right} stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="miter" />
    </svg>
  );
}
