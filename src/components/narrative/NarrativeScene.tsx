"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import BrandMark from "@/components/brand/BrandMark";
import type { Locale } from "@/i18n/config";
import type { NarrativeProgressRef } from "./scroll";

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
  theme: "dark" | "light";
  reducedMotion: boolean;
  locale: Locale;
  active: boolean;
  /** Called once the scene backdrop is ready (or has fallen back). */
  onSceneReady?: () => void;
}

export default function NarrativeScene({ progressRef, theme, reducedMotion, locale, active, onSceneReady }: NarrativeSceneProps) {
  const [mounted, setMounted] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const probe = document.createElement("canvas");
      const context = probe.getContext("webgl2") ?? probe.getContext("webgl");
      setWebgl(Boolean(context));
    } catch {
      setWebgl(false);
    }
  }, []);

  useEffect(() => {
    if (mounted && webgl !== null) onSceneReady?.();
  }, [mounted, webgl, onSceneReady]);

  const fallback = <StaticBackdrop showMark />;

  return (
    <div className="narrative-canvas" aria-hidden="true">
      {mounted && webgl ? (
        <SceneBoundary fallback={fallback}>
          <SceneCanvas
            progressRef={progressRef}
            theme={theme}
            reducedMotion={reducedMotion}
            locale={locale}
            active={active}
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
