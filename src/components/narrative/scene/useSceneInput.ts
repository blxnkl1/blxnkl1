"use client";

import { useEffect, useRef } from "react";
import { clamp } from "../math";

export interface SceneInput {
  /** Smoothed input values in -1..1. */
  x: number;
  y: number;
  /** Pointer target. */
  pointerX: number;
  pointerY: number;
  /** Device-orientation target. */
  tiltX: number;
  tiltY: number;
  coarse: boolean;
}

/**
 * Pointer + device-orientation input for the 3D scene.
 *
 * Desktop: continuous pointer parallax. Mobile: device tilt is the primary
 * input, with a graceful pointer fallback and no blocking permission prompts
 * (iOS permission is requested on the first user gesture).
 */
export function useSceneInput(reducedMotion: boolean, transitioning = false) {
  const inputRef = useRef<SceneInput>({
    x: 0,
    y: 0,
    pointerX: 0,
    pointerY: 0,
    tiltX: 0,
    tiltY: 0,
    coarse: false,
  });

  const transitioningRef = useRef(transitioning);

  useEffect(() => {
    transitioningRef.current = transitioning;
    if (transitioning) {
      const input = inputRef.current;
      input.pointerX = 0; input.pointerY = 0; input.tiltX = 0; input.tiltY = 0; input.x = 0; input.y = 0;
    }
  }, [transitioning]);

  useEffect(() => {
    const input = inputRef.current;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    input.coarse = coarse;

    if (reducedMotion) {
      input.pointerX = 0;
      input.pointerY = 0;
      input.tiltX = 0;
      input.tiltY = 0;
      return;
    }

    // cache viewport once per effect (and on resize) instead of per pointermove
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (transitioningRef.current) return; // no conflicting pointer during transitions
      // On touch devices the pointer only nudges the sphere; tilt leads.
      const weight = coarse ? 0.22 : 1;
      input.pointerX = clamp((event.clientX / vw - 0.5) * 2 * weight, -1, 1);
      input.pointerY = clamp((event.clientY / vh - 0.5) * 2 * weight, -1, 1);
    };

    const onOrientation = (event: DeviceOrientationEvent) => {
      if (transitioningRef.current) return;
      if (event.gamma == null || event.beta == null) return;
      input.tiltX = clamp(event.gamma / 32, -1, 1);
      input.tiltY = clamp((event.beta - 35) / 42, -1, 1);
    };

    let cancelled = false;
    const requestOrientation = () => {
      const Orientation = window.DeviceOrientationEvent as
        | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> })
        | undefined;
      if (Orientation && typeof Orientation.requestPermission === "function") {
        Orientation.requestPermission()
          .then((result) => {
            if (cancelled || result !== "granted") return; // don't add after cleanup
            window.addEventListener("deviceorientation", onOrientation, { passive: true });
          })
          .catch(() => {
            // Permission denied or unavailable: pointer fallback remains.
          });
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", requestOrientation, { once: true, passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    if (!coarse) window.addEventListener("deviceorientation", onOrientation, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", requestOrientation);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, [reducedMotion]);

  return inputRef;
}
