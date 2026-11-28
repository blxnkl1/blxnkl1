"use client";

/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { NarrativeProgressRef } from "../scroll";
import { GALAXY_FRAGMENT, GALAXY_VERTEX } from "./shaders";

interface GalaxyProps {
  progressRef: NarrativeProgressRef;
  theme: "dark" | "light";
  reducedMotion: boolean;
  count: number;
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

export default function Galaxy({ progressRef, theme, reducedMotion, count }: GalaxyProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, sizes, phases } = useMemo(() => buildGalaxy(count), [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -4), 40);
    return geo;
  }, [positions, sizes, phases]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uDrift: { value: 0.06 },
          uColorA: { value: new THREE.Color("#42E69A") },
          uColorB: { value: new THREE.Color("#A2FFD0") },
          uOpacity: { value: 0.55 },
          uLight: { value: 0 },
        },
        vertexShader: GALAXY_VERTEX,
        fragmentShader: GALAXY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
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

  useFrame((state) => {
    const points = pointsRef.current;
    if (!points) return;
    const progress = progressRef.current;
    const time = state.clock.elapsedTime * (reducedMotion ? 0.15 : 1);
    material.uniforms.uTime.value = time;
    material.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    material.uniforms.uDrift.value = reducedMotion ? 0 : 0.06;

    points.rotation.y = time * 0.02;
    points.position.y = (progress.scrollY / Math.max(1, progress.viewportHeight)) * 0.35;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
