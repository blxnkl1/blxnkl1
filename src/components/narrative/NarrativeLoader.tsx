"use client";

import { useEffect, useRef, useState } from "react";
import BrandMark from "@/components/brand/BrandMark";
import { clamp } from "./math";

interface NarrativeLoaderProps {
  reducedMotion: boolean;
  /** Assets/scene readiness. The counter holds at 099 until this is true. */
  ready: boolean;
  label: string;
  loadingLabel: string;
  onDone: () => void;
}

/**
 * Neon-sign loader: the bracket mark flickers between dim and lit states, the
 * flicker accelerates with progress, then settles to a steady glow and lifts
 * away. The page content is already in the DOM underneath.
 */
export default function NarrativeLoader({ reducedMotion, ready, label, loadingLabel, onDone }: NarrativeLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  const finishedRef = useRef(false);
  const readyRef = useRef(ready);
  const timeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    const duration = reducedMotion ? 450 : 2600;
    const start = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const t = clamp((now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      // Reach 99 and hold until assets are ready; then complete to 100.
      const cap = readyRef.current ? 100 : 99;
      setProgress(Math.floor(eased * cap));

      if (t < 1 || !readyRef.current) {
        frame = requestAnimationFrame(tick);
        return;
      }

      if (!finishedRef.current) {
        finishedRef.current = true;
        setProgress(100);
        setDone(true);
        onDone();
        timeoutRef.current = window.setTimeout(() => setGone(true), 1600);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (timeoutRef.current !== undefined) window.clearTimeout(timeoutRef.current);
    };
  }, [onDone, reducedMotion]);

  if (gone) return null;

  const padded = String(progress).padStart(3, "0");
  const flickerDuration = 1.8 - (progress / 100) * 1.25;

  return (
    <div
      className={`narrative-loader ${done ? "is-done" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="narrative-loader-center">
        <div
          className={`narrative-loader-mark ${done ? "is-lit" : ""}`}
          style={{ ["--flicker-duration" as string]: `${flickerDuration.toFixed(2)}s` }}
        >
          <BrandMark className="narrative-loader-glyph" strokeWidth={5.2} />
        </div>
        <div className="narrative-loader-progress" aria-hidden="true">
          <i style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="narrative-loader-footer">
        <span className="narrative-loader-number">{padded}</span>
        <span className="narrative-loader-label">{loadingLabel}</span>
      </div>
    </div>
  );
}
