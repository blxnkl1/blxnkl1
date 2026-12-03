"use client";

import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { narrativeContent } from "@/content/narrative";
import {
  RENDER_BUDGETS,
  galaxySizeCompensation,
  readRenderQualitySignals,
  resolveGalaxyDensity,
  resolveRenderQuality,
} from "@/lib/renderQuality";
import type { Locale } from "@/i18n/config";
import type { NarrativeProgressRef } from "../scroll";
import type { CinematicTransitionState } from "../transition/types";
import HeroOrganism from "../organism/HeroOrganism";
import CardDeck from "./CardDeck";
import FinaleMark from "./FinaleMark";
import Galaxy from "./Galaxy";
import Terrain from "./Terrain";
import { useSceneInput } from "./useSceneInput";

interface SceneCanvasProps {
  progressRef: NarrativeProgressRef;
  /** Cinematic hourglass transition state (separate from section content). */
  transitionRef?: React.MutableRefObject<CinematicTransitionState>;
  /** True while a cinematic transition is running (suppress conflicting input). */
  transitioning?: boolean;
  theme: "dark" | "light";
  reducedMotion: boolean;
  locale: Locale;
  active: boolean;
  /** Called once the hero organism has produced real frames. */
  onHeroReady?: () => void;
}

function SceneContents({
  progressRef,
  transitionRef,
  transitioning = false,
  theme,
  reducedMotion,
  locale,
  active,
  onHeroReady,
}: SceneCanvasProps) {
  const inputRef = useSceneInput(reducedMotion, transitioning);
  const content = narrativeContent[locale];
  const rtl = locale === "fa";

  // Shared capability profile (same module as every other WebGL surface).
  // Desktop keeps the approved 24k field; touch devices start at a controlled
  // density and `Galaxy` corrects it from measured frame time, so capable
  // phones keep their detail while weaker hardware sheds particles gradually.
  const { galaxyCount, dprMax, antialias, sizeScale } = useMemo(() => {
    const signals = readRenderQualitySignals();
    const quality = resolveRenderQuality(signals);
    const budget = RENDER_BUDGETS[quality];
    const count = resolveGalaxyDensity(signals, quality);
    return {
      galaxyCount: count,
      // The Canvas is the single owner of the drawing-buffer resolution. Touch
      // GPUs are fill-rate bound and every particle is a blended sprite, so the
      // mobile buffer is capped at 1: the same particles, shape, density and
      // interaction at CSS-pixel size, at roughly a quarter of the fragment
      // work on a mid-range Android phone. Desktop is untouched.
      dprMax: signals.coarsePointer ? Math.min(budget.dprCap, 1) : budget.dprCap,
      antialias: budget.antialias,
      sizeScale: galaxySizeCompensation(count),
    };
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 40, near: 0.1, far: 100 }}
      dpr={[1, dprMax]}
      frameloop={active ? "always" : "demand"}
      gl={{ alpha: true, antialias, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearAlpha(0);
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1.15} color="#E9FFF7" />
      <pointLight position={[-4, -2, 3]} intensity={2.2} color="#42E69A" />

      <HeroOrganism
        progressRef={progressRef}
        inputRef={inputRef}
        theme={theme}
        reducedMotion={reducedMotion}
        rtl={rtl}
        onFirstFrame={onHeroReady}
      />
      <Galaxy
        progressRef={progressRef}
        transitionRef={transitionRef}
        theme={theme}
        reducedMotion={reducedMotion}
        count={galaxyCount}
        sizeScale={sizeScale}
      />
      <CardDeck
        items={content.divisions.items}
        progressKey="divisions"
        progressRef={progressRef}
        inputRef={inputRef}
        theme={theme}
        locale={locale}
        reducedMotion={reducedMotion}
        rtl={rtl}
      />
      <CardDeck
        items={content.projects.items}
        progressKey="projects"
        progressRef={progressRef}
        inputRef={inputRef}
        theme={theme}
        locale={locale}
        reducedMotion={reducedMotion}
        rtl={rtl}
      />
      <FinaleMark
        progressRef={progressRef}
        inputRef={inputRef}
        theme={theme}
        reducedMotion={reducedMotion}
        rtl={rtl}
      />
      <Terrain progressRef={progressRef} theme={theme} reducedMotion={reducedMotion} />
    </Canvas>
  );
}

export default SceneContents;
