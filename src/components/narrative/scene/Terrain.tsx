"use client";

/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothstep } from "../math";
import type { NarrativeProgressRef } from "../scroll";
import { TERRAIN_FRAGMENT, TERRAIN_VERTEX } from "./shaders";

interface TerrainProps {
  progressRef: NarrativeProgressRef;
  theme: "dark" | "light";
  reducedMotion: boolean;
}

export default function Terrain({ progressRef, theme, reducedMotion }: TerrainProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => new THREE.PlaneGeometry(18, 9, 72, 36), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uMint: { value: new THREE.Color("#42E69A") },
          uOpacity: { value: 0 },
          uLight: { value: 0 },
        },
        vertexShader: TERRAIN_VERTEX,
        fragmentShader: TERRAIN_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        wireframe: true,
      }),
    [],
  );

  useEffect(() => {
    if (theme === "light") {
      (material.uniforms.uMint.value as THREE.Color).set("#087A49");
      material.uniforms.uLight.value = 1;
      material.blending = THREE.NormalBlending;
    } else {
      (material.uniforms.uMint.value as THREE.Color).set("#42E69A");
      material.uniforms.uLight.value = 0;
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
    const mesh = meshRef.current;
    if (!mesh) return;

    const progress = progressRef.current;
    const arrival = progress.finaleArrival;
    mesh.visible = arrival > 0.002;
    if (!mesh.visible) return;

    const camera = state.camera as THREE.PerspectiveCamera;
    const visibleHeight =
      2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.abs(camera.position.z);
    mesh.position.y = -visibleHeight * 0.45;

    material.uniforms.uTime.value = state.clock.elapsedTime * (reducedMotion ? 0.15 : 1);
    material.uniforms.uOpacity.value = smoothstep(0.2, 0.8, arrival);
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, -1.5]}
      visible={false}
    />
  );
}
