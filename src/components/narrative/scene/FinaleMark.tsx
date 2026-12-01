"use client";

/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getBracketMarkGeometries } from "@/components/brand/bracketGeometry";
import { FINALE_MARK_APPEARANCE } from "@/lib/theme";
import { clamp, easeOutCubic, lerp } from "../math";
import type { NarrativeProgressRef } from "../scroll";
import type { SceneInput } from "./useSceneInput";

interface FinaleMarkProps {
  progressRef: NarrativeProgressRef;
  inputRef: React.MutableRefObject<SceneInput>;
  theme: "dark" | "light";
  reducedMotion: boolean;
  rtl: boolean;
}

/**
 * Section 08 mark. Uses the exact bracket outline shared with the SVG loading
 * logo, extruded into 3D and finished in a darker brand material.
 */
export default function FinaleMark({ progressRef, inputRef, theme, reducedMotion, rtl }: FinaleMarkProps) {
  const groupRef = useRef<THREE.Group>(null);

  const geometries = useMemo(() => getBracketMarkGeometries(0.062), []);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0B3A28"),
        metalness: 0.8,
        roughness: 0.26,
        emissive: new THREE.Color("#0DBB70"),
        emissiveIntensity: 0.42,
      }),
    [],
  );

  const edgeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#42E69A"),
        transparent: true,
        opacity: 0.22,
      }),
    [],
  );

  useEffect(() => {
    // Theme finish comes from the central scene configuration; the geometry is
    // shared and never varies by theme.
    const appearance = FINALE_MARK_APPEARANCE[theme];
    material.color.set(appearance.color);
    material.emissive.set(appearance.emissive);
    material.emissiveIntensity = appearance.emissiveIntensity;
    material.metalness = appearance.metalness;
    material.roughness = appearance.roughness;
    material.opacity = appearance.opacity;
    material.transparent = appearance.opacity < 1;
    edgeMaterial.color.set(appearance.edgeColor);
    edgeMaterial.opacity = appearance.edgeOpacity;
    material.needsUpdate = true;
  }, [theme, material, edgeMaterial]);

  useEffect(() => {
    return () => {
      material.dispose();
      edgeMaterial.dispose();
    };
  }, [material, edgeMaterial]);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;

    const progress = progressRef.current;
    const arrival = progress.finaleArrival;
    const visible = arrival > 0.002;
    group.visible = visible;
    if (!visible) return;

    const camera = state.camera as THREE.PerspectiveCamera;
    const visibleHeight =
      2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.abs(camera.position.z);
    const portrait = camera.aspect < 0.95;

    const eased = easeOutCubic(clamp(arrival));
    const appearance = FINALE_MARK_APPEARANCE[theme];
    const ringY = visibleHeight * (portrait ? appearance.rise * 1.4 : appearance.rise);
    // Framing comes from the theme configuration: geometry is unchanged, only
    // the group scale and position (light sits smaller and higher above the
    // headline so the two do not compete).
    const ringScale = (portrait ? 0.8 : 1.0) * appearance.scale;
    const time = state.clock.elapsedTime * (reducedMotion ? 0.15 : 1);
    const input = inputRef.current;

    group.position.y = lerp(-visibleHeight * 0.75, ringY, eased);
    group.scale.setScalar(ringScale);
    // Front-facing at all times: only a restrained perspective drift, never an
    // edge-on rotation that would hide the central gap.
    group.rotation.y = 0.035 * Math.sin(time * 0.22) + input.x * 0.025 * (rtl ? -1 : 1);
    group.rotation.x = -0.06 + input.y * 0.012;
    group.rotation.z = Math.sin(time * 0.15) * 0.008;
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={geometries.left} material={material} />
      <mesh geometry={geometries.right} material={material} />
      <lineSegments geometry={geometries.leftEdges} material={edgeMaterial} />
      <lineSegments geometry={geometries.rightEdges} material={edgeMaterial} />
    </group>
  );
}
