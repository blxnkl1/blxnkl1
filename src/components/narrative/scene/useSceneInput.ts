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
export function useSceneInput(reducedMotion: boolean) {
  const inputRef = useRef<SceneInput>({
    x: 0,
    y: 0,
    pointerX: 0,
    pointerY: 0,
    tiltX: 0,
    tiltY: 0,
    coarse: false,
  });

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

    const onPointerMove = (event: PointerEvent) => {
      // On touch devices the pointer only nudges the sphere; tilt leads.
      const weight = coarse ? 0.22 : 1;
      input.pointerX = clamp((event.clientX / window.innerWidth - 0.5) * 2 * weight, -1, 1);
      input.pointerY = clamp((event.clientY / window.innerHeight - 0.5) * 2 * weight, -1, 1);
    };

    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma == null || event.beta == null) return;
      input.tiltX = clamp(event.gamma / 32, -1, 1);
      input.tiltY = clamp((event.beta - 35) / 42, -1, 1);
    };

    const requestOrientation = () => {
      const Orientation = window.DeviceOrientationEvent as
        | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> })
        | undefined;
      if (Orientation && typeof Orientation.requestPermission === "function") {
        Orientation.requestPermission()
          .then((result) => {
            if (result === "granted") {
              window.addEventListener("deviceorientation", onOrientation, { passive: true });
            }
          })
          .catch(() => {
            // Permission denied or unavailable: pointer fallback remains.
          });
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", requestOrientation, { once: true, passive: true });
    if (!coarse) window.addEventListener("deviceorientation", onOrientation, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", requestOrientation);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, [reducedMotion]);

  return inputRef;
}
