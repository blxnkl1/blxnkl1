"use client";

/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, damp, easeOutCubic, smoothstep } from "../math";
import type { NarrativeProgressRef } from "../scroll";
import type { SceneInput } from "./useSceneInput";
import {
  SPHERE_FRAGMENT,
  SPHERE_NODE_FRAGMENT,
  SPHERE_NODE_VERTEX,
  SPHERE_VERTEX,
  SPHERE_WIRE_FRAGMENT,
} from "./shaders";

interface HeroSphereProps {
  progressRef: NarrativeProgressRef;
  inputRef: React.MutableRefObject<SceneInput>;
  theme: "dark" | "light";
  reducedMotion: boolean;
  quality: "high" | "low";
  rtl: boolean;
}

const INTRO_PERSONALITY = { amp: 0.02, freq: 1.0, speed: 0.3 };
const PHILOSOPHY_PERSONALITIES = [
  { amp: 0.016, freq: 0.9, speed: 0.25 }, // Create — calm, forming
  { amp: 0.022, freq: 1.4, speed: 0.55 }, // Explore — wandering
  { amp: 0.03, freq: 2.5, speed: 1.15 }, // Experiment — unstable
  { amp: 0.014, freq: 1.0, speed: 0.35 }, // Evolve — refined
];

const PALETTE = {
  dark: {
    a: "#063B27",
    b: "#087A49",
    mint: "#42E69A",
    soft: "#A2FFD0",
  },
  light: {
    a: "#052A1B",
    b: "#0A4A30",
    mint: "#0DBB70",
    soft: "#42E69A",
  },
} as const;

export default function HeroSphere({
  progressRef,
  inputRef,
  theme,
  reducedMotion,
  quality,
  rtl,
}: HeroSphereProps) {
  const groupRef = useRef<THREE.Group>(null);
  const smoothRef = useRef({ x: 0, y: 0, amp: INTRO_PERSONALITY.amp, freq: 1, speed: 0.3, phil: 0 });

  const detail = quality === "high" ? 5 : 4;
  const nodeDetail = quality === "high" ? 4 : 3;

  const solidGeometry = useMemo(() => new THREE.IcosahedronGeometry(1.58, detail), [detail]);
  const nodeGeometry = useMemo(() => new THREE.IcosahedronGeometry(1.585, nodeDetail), [nodeDetail]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: INTRO_PERSONALITY.amp },
      uFreq: { value: INTRO_PERSONALITY.freq },
      uSpeed: { value: INTRO_PERSONALITY.speed },
      uIntro: { value: 0 },
      uOpacity: { value: 1 },
      uPixelRatio: { value: 1 },
      uLight: { value: 0 },
      uColA: { value: new THREE.Color(PALETTE.dark.a) },
      uColB: { value: new THREE.Color(PALETTE.dark.b) },
      uMint: { value: new THREE.Color(PALETTE.dark.mint) },
      uSoft: { value: new THREE.Color(PALETTE.dark.soft) },
    }),
    [],
  );

  const solidMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERTEX,
        fragmentShader: SPHERE_FRAGMENT,
        transparent: true,
        depthWrite: true,
        side: THREE.FrontSide,
      }),
    [uniforms],
  );

  const wireMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERTEX,
        fragmentShader: SPHERE_WIRE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        wireframe: true,
      }),
    [uniforms],
  );

  const nodeMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_NODE_VERTEX,
        fragmentShader: SPHERE_NODE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );

  useEffect(() => {
    const palette = PALETTE[theme];
    (uniforms.uColA.value as THREE.Color).set(palette.a);
    (uniforms.uColB.value as THREE.Color).set(palette.b);
    (uniforms.uMint.value as THREE.Color).set(palette.mint);
    (uniforms.uSoft.value as THREE.Color).set(palette.soft);
    uniforms.uLight.value = theme === "light" ? 1 : 0;
    solidMaterial.needsUpdate = true;
    wireMaterial.needsUpdate = true;
    nodeMaterial.needsUpdate = true;
  }, [theme, uniforms, solidMaterial, wireMaterial, nodeMaterial]);

  useEffect(() => {
    return () => {
      solidGeometry.dispose();
      nodeGeometry.dispose();
      solidMaterial.dispose();
      wireMaterial.dispose();
      nodeMaterial.dispose();
    };
  }, [solidGeometry, nodeGeometry, solidMaterial, wireMaterial, nodeMaterial]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const progress = progressRef.current;
    const smooth = smoothRef.current;
    const time = state.clock.elapsedTime * (reducedMotion ? 0.15 : 1);

    uniforms.uTime.value = time;
    uniforms.uPixelRatio.value = state.gl.getPixelRatio();

    const camera = state.camera as THREE.PerspectiveCamera;
    const visibleHeight =
      2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.abs(camera.position.z);
    const visibleWidth = visibleHeight * camera.aspect;
    const portrait = camera.aspect < 0.95;

    const intro = progress.readyAt
      ? easeOutCubic(clamp((performance.now() - progress.readyAt) / (reducedMotion ? 1 : 2600)))
      : 0;
    uniforms.uIntro.value = intro;

    const divisionArrival = progress.divisionsArrival;
    const visibility = 1 - smoothstep(0.15, 0.85, divisionArrival);
    uniforms.uOpacity.value = visibility;
    group.visible = visibility > 0.01 && intro > 0.001;
    if (!group.visible) return;

    const philosophy = progress.philosophy;
    const index = philosophy > 0.002 ? Math.min(3, Math.floor(philosophy * 4)) : -1;
    const personality = index < 0 ? INTRO_PERSONALITY : PHILOSOPHY_PERSONALITIES[index];

    const lambda = reducedMotion ? 200 : 3;
    smooth.amp = damp(smooth.amp, personality.amp, lambda, delta);
    smooth.freq = damp(smooth.freq, personality.freq, lambda, delta);
    smooth.speed = damp(smooth.speed, personality.speed, lambda, delta);
    uniforms.uAmp.value = smooth.amp;
    uniforms.uFreq.value = smooth.freq;
    uniforms.uSpeed.value = smooth.speed;

    // Combined pointer / tilt input, damped for a smooth, predictable response.
    const input = inputRef.current;
    const targetX = input.coarse ? input.tiltX * 0.78 + input.pointerX * 0.22 : input.pointerX;
    const targetY = input.coarse ? input.tiltY * 0.78 + input.pointerY * 0.22 : input.pointerY;
    const inputLambda = reducedMotion ? 200 : 3;
    smooth.x = damp(smooth.x, targetX, inputLambda, delta);
    smooth.y = damp(smooth.y, targetY, inputLambda, delta);

    const baseScale = portrait
      ? clamp((visibleWidth * 0.5) / 1.4, 0.6, 1.0)
      : 1.05 * clamp(camera.aspect / 1.78, 0.8, 1.1);
    const scrollFactor = 1 + Math.min(progress.scrollY / Math.max(1, progress.viewportHeight), 1) * 0.08;

    const baseX = portrait ? 0 : visibleWidth * 0.2 * (rtl ? -1 : 1);
    const baseY = portrait ? visibleHeight * 0.16 : 0;

    group.position.set(baseX + smooth.x * 0.22, baseY - smooth.y * 0.14, 0);
    group.scale.setScalar(baseScale * scrollFactor);
    group.rotation.y = time * 0.12 + progress.scrollY * 0.0012 + smooth.x * 0.72;
    group.rotation.x = smooth.y * 0.52 + Math.sin(time * 0.2) * 0.08;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={solidGeometry} material={solidMaterial} />
      <mesh geometry={solidGeometry} material={wireMaterial} renderOrder={2} />
      <points geometry={nodeGeometry} material={nodeMaterial} renderOrder={3} />
    </group>
  );
}
