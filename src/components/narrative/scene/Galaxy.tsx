"use client";

/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { NarrativeProgressRef } from "../scroll";
import type { CinematicTransitionState } from "../transition/types";
import { AdaptiveDensity } from "@/lib/renderQuality";
import { FrameRateSampler } from "../transition/quality";
import { GALAXY_FRAGMENT, GALAXY_VERTEX } from "./shaders";

interface GalaxyProps {
  progressRef: NarrativeProgressRef;
  theme: "dark" | "light";
  reducedMotion: boolean;
  count: number;
  /** Point-size compensation for a reduced particle density. */
  sizeScale?: number;
  /** Cinematic particle data-flow transition state (kept separate from content). */
  transitionRef?: React.MutableRefObject<CinematicTransitionState>;
}

function buildGalaxy(count: number) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    // Spiral arms, a dense core and a sparse halo — a galaxy, not dust.
    const arm = Math.floor(Math.random() * 4);
    const along = Math.pow(Math.random(), 0.72) * 10.5;
    const angle = arm * Math.PI * 0.5 + along * 0.38 + (Math.random() - 0.5) * 0.66;
    const spread = 0.16 + along * 0.09;
    const core = Math.random() < 0.2;
    const radius = core ? Math.random() * 2.4 : along;
    const theta = angle + (Math.random() - 0.5) * spread;
    const depth = (Math.random() - 0.5) * (core ? 2.2 : 2.2 + along * 0.12);
    const halo = Math.random() < 0.42;

    const i3 = i * 3;
    positions[i3] = halo
      ? (Math.random() - 0.5) * 21
      : Math.cos(theta) * radius + (Math.random() - 0.5) * 0.65;
    positions[i3 + 1] = halo
      ? (Math.random() - 0.5) * 12
      : Math.sin(theta) * radius * 0.58 + depth;
    positions[i3 + 2] = halo ? -2 - Math.random() * 9 : Math.sin(theta) * radius * 0.32 - 3 - Math.random() * 3;

    // Slightly larger than the previous near-invisible revision, still star-like.
    sizes[i] = 0.42 + Math.random() * 0.92;
    phases[i] = Math.random() * Math.PI * 2;
  }

  return { positions, sizes, phases };
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep01(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

/** Data-flow blend from authoritative scroll `p` (matches GLSL). */
function streamFromProgress(p: number): number {
  return clamp01(smoothstep01(0, 0.3, p) * (1 - smoothstep01(0.7, 1, p)));
}

export default function Galaxy({ progressRef, theme, reducedMotion, count, sizeScale = 1, transitionRef }: GalaxyProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const fpsRef = useRef(new FrameRateSampler(0.1));
  /** Resting-state density, corrected from measured frame time (not mid-transition). */
  const densityRef = useRef(new AdaptiveDensity());

  const { positions, sizes, phases } = useMemo(() => buildGalaxy(count), [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -4), 40);
    geo.setDrawRange(0, count);
    return geo;
  }, [positions, sizes, phases, count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uSizeScale: { value: sizeScale },
          uDrift: { value: 0.06 },
          uColorA: { value: new THREE.Color("#42E69A") },
          uColorB: { value: new THREE.Color("#A2FFD0") },
          uOpacity: { value: 0.55 },
          uLight: { value: 0 },
          // cinematic particle data flow (single authoritative progress)
          uTransition: { value: 0 },
          uDirection: { value: 1 },
          uReducedMotion: { value: 0 },
          uAspect: { value: 1.6 },
          uStreamScale: { value: 1 },
          uStreamScaleY: { value: 1 },
          uQuality: { value: 1 },
          uDriftScale: { value: 1 },
          uSecondary: { value: 1 },
        },
        vertexShader: GALAXY_VERTEX,
        fragmentShader: GALAXY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    [sizeScale],
  );

  useEffect(() => {
    const uniforms = material.uniforms;
    if (theme === "light") {
      (uniforms.uColorA.value as THREE.Color).set("#1D5A43");
      (uniforms.uColorB.value as THREE.Color).set("#0F7A55");
      uniforms.uOpacity.value = 0.42;
      uniforms.uLight.value = 1;
      material.blending = THREE.NormalBlending;
    } else {
      (uniforms.uColorA.value as THREE.Color).set("#42E69A");
      (uniforms.uColorB.value as THREE.Color).set("#A2FFD0");
      uniforms.uOpacity.value = 0.55;
      uniforms.uLight.value = 0;
      material.blending = THREE.AdditiveBlending;
    }
    material.needsUpdate = true;
  }, [theme, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const points = pointsRef.current;
    if (!points) return;
    const progress = progressRef.current;
    fpsRef.current.sample(delta * 1000);
    if (transitionRef) transitionRef.current.fps = fpsRef.current.fps;
    const time = state.clock.elapsedTime * (reducedMotion ? 0.15 : 1);
    const uniforms = material.uniforms;
    uniforms.uTime.value = time;
    uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    uniforms.uDrift.value = reducedMotion ? 0 : 0.06;

    // Cinematic particle data flow (animation state separate from content).
    // SINGLE authoritative source: normalized scroll progress `tr.progress`.
    const tr = transitionRef?.current;
    const active = Boolean(tr && tr.active);
    const reducedTransition = active && Boolean(tr?.reducedMotion);
    const transitionProgress = active ? clamp01(tr?.progress ?? 0) : 0;
    // local stream blend (for resting suppression); shader derives its own
    const stream = active ? streamFromProgress(transitionProgress) : 0;
    // Measured-density correction only while resting: a transition owns the
    // frame budget and must never change density mid-flight.
    if (!active && !reducedMotion) {
      densityRef.current.sample(delta * 1000, performance.now());
    }
    uniforms.uTransition.value = transitionProgress;
    uniforms.uDirection.value = tr?.direction ?? 1;
    uniforms.uReducedMotion.value = reducedTransition ? 1 : 0;
    uniforms.uAspect.value = tr ? tr.aspect : 1.6;
    uniforms.uStreamScale.value = tr ? tr.streamScale : 1;
    uniforms.uStreamScaleY.value = tr ? tr.streamScaleY : 1;
    uniforms.uQuality.value = tr ? tr.shaderQuality : 1;
    uniforms.uDriftScale.value = tr ? tr.driftScale : 1;
    uniforms.uSecondary.value = tr && tr.active ? (tr.secondaryEffects ? 1 : 0) : 1;

    // Adaptive particle fraction: transition quality and measured resting
    // density combine; restoring the full count is instant (no buffer rebuild).
    const transitionFraction = tr && tr.active ? Math.max(0.2, Math.min(1, tr.particleFraction)) : 1;
    const fraction = Math.min(transitionFraction, densityRef.current.fraction);
    const drawCount = Math.max(1, Math.floor(count * fraction));
    if (geometry.drawRange.count !== drawCount) geometry.setDrawRange(0, drawCount);

    // Suppress ordinary parallax/rotation while the current is forming so the
    // flow stays readable; restored when not transitioning.
    const resting = 1 - stream;
    points.rotation.y = time * 0.02 * resting;
    points.position.y = (progress.scrollY / Math.max(1, progress.viewportHeight)) * 0.35 * resting;

    // ---- final-frame acknowledgement ----
    // Arguments are set for this render pass; R3F renders immediately after
    // useFrame. Acknowledging here tells the lifecycle that the published final
    // state (p = 1) has actually been consumed by the renderer, so it may now
    // reset. Only the token exactly matching the published one is accepted, and
    // only while the final progress is truly 1.
    if (tr) {
      tr.renderFrames += 1;
      tr.renderedProgress = transitionProgress;
      if (tr.active && tr.finalRenderToken !== 0 && transitionProgress >= 1 - 1e-4) {
        tr.renderedToken = tr.finalRenderToken;
      }
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
