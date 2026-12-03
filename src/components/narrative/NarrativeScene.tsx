"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import BrandMark from "@/components/brand/BrandMark";
import type { Locale } from "@/i18n/config";
import { detectWebglSupport } from "@/lib/renderQuality";
import type { NarrativeProgressRef } from "./scroll";
import type { CinematicTransitionState } from "./transition/types";

const SceneCanvas = dynamic(() => import("./scene/SceneCanvas"), {
  ssr: false,
  loading: () => null,
});

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StaticBackdrop({ showMark = false }: { showMark?: boolean }) {
  return (
    <div className="narrative-static-field" aria-hidden="true">
      <div className="narrative-static-veil" />
      {showMark ? (
        <div className="narrative-static-mark">
          <BrandMark className="h-full w-full" strokeWidth={5} />
        </div>
      ) : null}
    </div>
  );
}

interface NarrativeSceneProps {
  progressRef: NarrativeProgressRef;
  /** Cinematic particle data-flow transition state (separate from section content). */
  transitionRef?: React.MutableRefObject<CinematicTransitionState>;
  /** True while a cinematic transition is running. */
  transitioning?: boolean;
  theme: "dark" | "light";
  reducedMotion: boolean;
  locale: Locale;
  active: boolean;
  /** Called once the scene backdrop is ready (or has fallen back). */
  onSceneReady?: () => void;
}

export default function NarrativeScene({ progressRef, transitionRef, transitioning, theme, reducedMotion, locale, active, onSceneReady }: NarrativeSceneProps) {
  const [mounted, setMounted] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  /** Remount key used to rebuild the scene after a lost GL context. */
  const [sceneKey, setSceneKey] = useState(0);
  const lossCountRef = useRef(0);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    // One shared, self-releasing probe (see `detectWebglSupport`): a second
    // throwaway context per page load was enough to hit iOS Safari's live-context
    // cap on navigation and silently drop the live scene.
    setWebgl(detectWebglSupport());
  }, []);

  /**
   * iOS/Android drop WebGL contexts under memory pressure or after repeated
   * navigation. Without a recovery path the canvas keeps its last frame
   * forever ("the particle animations are missing"); the scene is rebuilt once
   * the browser has released the old context.
   */
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !webgl) return;
    const onLost = (event: Event) => {
      event.preventDefault(); // request restoration instead of a dead canvas
      if (lossCountRef.current >= 2) return;
      lossCountRef.current += 1;
      window.setTimeout(() => setSceneKey((key) => key + 1), 250);
    };
    host.addEventListener("webglcontextlost", onLost, true);
    return () => host.removeEventListener("webglcontextlost", onLost, true);
  }, [webgl]);

  const readySentRef = useRef(false);
  const markReady = useCallback(() => {
    if (readySentRef.current) return;
    readySentRef.current = true;
    onSceneReady?.();
  }, [onSceneReady]);

  /**
   * The loader holds at 099 until the hero organism has drawn a real frame.
   * Without WebGL the static backdrop is ready immediately; with WebGL the
   * first-frame callback is preferred, and the daylight timer below is only a
   * safety net so a blank canvas can never stall the experience.
   */
  useEffect(() => {
    if (!mounted || webgl === null) return;
    if (webgl === false) {
      markReady();
      return;
    }
    const fallback = window.setTimeout(markReady, 5000);
    return () => window.clearTimeout(fallback);
  }, [mounted, webgl, markReady]);

  const fallback = <StaticBackdrop showMark />;

  return (
    <div ref={hostRef} className="narrative-canvas" aria-hidden="true">
      {mounted && webgl ? (
        <SceneBoundary fallback={fallback}>
          <SceneCanvas
            key={sceneKey}
            progressRef={progressRef}
            transitionRef={transitionRef}
            transitioning={transitioning}
            theme={theme}
            reducedMotion={reducedMotion}
            locale={locale}
            active={active}
            onHeroReady={markReady}
          />
        </SceneBoundary>
      ) : (
        <StaticBackdrop />
      )}
      {webgl === false ? (
        <p className="narrative-webgl-note">
          The 3D scene could not start. The content below still works.
        </p>
      ) : null}
    </div>
  );
}
