"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { ParticleShape } from "@/lib/particles/shapes";
import { StaticBracket } from "./ParticleFallback";

/**
 * Defers the three.js bundle until after hydration. The particle field is purely
 * decorative, so it must never compete with content for the initial load — this
 * wrapper is what keeps the WebGL chunk out of the critical path on every page.
 *
 * The static bracket lives here, outside the deferred module, so the brand
 * visual paints immediately and stays put if the WebGL scene never reports a
 * frame. It fades out only after the live field has drawn.
 */
const ParticleField = dynamic(() => import("./ParticleField"), {
  ssr: false,
  loading: () => null,
});

interface ParticleBackgroundProps {
  shapes: ParticleShape[];
  scrollStops?: number[];
  variant?: "hero" | "ambient";
}

export default function ParticleBackground({ shapes, scrollStops, variant = "ambient" }: ParticleBackgroundProps) {
  const [rendered, setRendered] = useState(false);

  return (
    <>
      <StaticBracket variant={variant} visible={!rendered} />
      <ParticleField
        shapes={shapes}
        scrollStops={scrollStops}
        variant={variant}
        onRendered={() => setRendered(true)}
      />
    </>
  );
}
