import BrandMark from "@/components/brand/BrandMark";

/**
 * Static particle fallbacks.
 *
 * Kept in a module with no three.js dependency so they can paint immediately,
 * before the deferred WebGL bundle has even been requested. They are also the
 * permanent fallback when WebGL is unavailable or the scene never produces a
 * frame — the hero must never be an empty frame.
 */

/** The blxnkl1 brackets, positioned roughly where the hero particle formation
 * sits. Fades out once the live field reports its first drawn frame. */
export function StaticBracket({
  variant = "ambient",
  visible = true,
}: {
  variant?: "hero" | "ambient";
  visible?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      role="presentation"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-700 ease-out ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className={`absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 ${
          variant === "hero"
            ? "w-[58vw] max-w-[300px] md:left-auto md:w-[40vw] md:max-w-[560px] md:translate-x-0 md:right-[6%] md:rtl:left-[6%] md:rtl:right-auto"
            : "w-[52vw] max-w-[280px] md:left-auto md:w-[34vw] md:max-w-[460px] md:translate-x-0 md:right-[8%] md:rtl:left-[8%] md:rtl:right-auto"
        }`}
      >
        <BrandMark className="h-auto w-full text-primary" strokeWidth={2.5} glow />
      </div>
    </div>
  );
}

/** Decorative layers used when the field cannot render (no WebGL / failure).
 * The bracket itself is rendered by `ParticleBackground` so it can paint before
 * the deferred bundle loads and stay visible when the canvas never reports. */
export function StaticFallbackLayers() {
  return (
    <>
      <div className="absolute inset-0 hero-veil" />
      <div className="absolute inset-0 grid-hairlines opacity-40" />
    </>
  );
}
