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
 * Geometry is shared with the hero particle formation (see
 * src/lib/particles/shapes.ts) — never redesign the glyph without owner sign-off.
 */
export default function BrandMark({ className = "h-8 w-8 text-primary", glow = false, title, strokeWidth = 6 }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 56"
      className={className}
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={glow ? { filter: "drop-shadow(0 0 14px color-mix(in srgb, currentColor 45%, transparent))" } : undefined}
    >
      <path d="M21 3.5H7.5V52.5H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="miter" />
      <path d="M43 3.5H56.5V52.5H43" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="miter" />
    </svg>
  );
}
