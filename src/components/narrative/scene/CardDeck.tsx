"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DIVISION_ACCENTS, DIVISION_ACCENTS_LIGHT, DIVISION_PALETTES, type DeckItem } from "@/content/narrative";
import type { Locale } from "@/i18n/config";
import { clamp, damp, lerp, smoothstep } from "../math";
import type { NarrativeProgress, NarrativeProgressRef } from "../scroll";
import { createCardLabelTexture } from "./cardLabel";
import { CARD_FRAGMENT, CARD_VERTEX } from "./shaders";
import type { SceneInput } from "./useSceneInput";

const CARD_WIDTH = 1.8;
const CARD_HEIGHT = 2.5;

const LIGHT_ACCENTS: Record<string, string> = {
  // Project cards keep the approved brand accents.
  [DIVISION_ACCENTS.apps]: DIVISION_ACCENTS_LIGHT.apps,
  [DIVISION_ACCENTS.labs]: DIVISION_ACCENTS_LIGHT.labs,
  [DIVISION_ACCENTS.games]: DIVISION_ACCENTS_LIGHT.games,
  [DIVISION_ACCENTS.sec]: DIVISION_ACCENTS_LIGHT.sec,
  // Division cards use the palette sampled from their logo artwork.
  [DIVISION_PALETTES.apps.primary]: DIVISION_PALETTES.apps.primaryLight,
  [DIVISION_PALETTES.labs.primary]: DIVISION_PALETTES.labs.primaryLight,
  [DIVISION_PALETTES.games.primary]: DIVISION_PALETTES.games.primaryLight,
  [DIVISION_PALETTES.sec.primary]: DIVISION_PALETTES.sec.primaryLight,
};

interface CardDeckProps {
  items: DeckItem[];
  progressKey: "divisions" | "projects";
  progressRef: NarrativeProgressRef;
  inputRef: React.MutableRefObject<SceneInput>;
  theme: "dark" | "light";
  locale: Locale;
  reducedMotion: boolean;
  rtl: boolean;
}

export default function CardDeck({
  items,
  progressKey,
  progressRef,
  inputRef,
  theme,
  locale,
  reducedMotion,
  rtl,
}: CardDeckProps) {
  const groupRef = useRef<THREE.Group>(null);

  const geometry = useMemo(() => new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT), []);

  const materials = useMemo(() => {
    const light = theme === "light";
    return items.map((item) => {
      const palette = item.palette ? DIVISION_PALETTES[item.palette] : null;
      const accent = light
        ? (palette?.primaryLight ?? LIGHT_ACCENTS[item.color] ?? item.color)
        : item.color;
      const texture = createCardLabelTexture(item, { theme, locale, accent });
      return new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX,
        fragmentShader: CARD_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uType: { value: item.pattern },
          uActive: { value: 1 },
          uOpacity: { value: 1 },
          uLight: { value: light ? 1 : 0 },
          uDim: { value: light ? 0.66 : 0.42 },
          uPalette: { value: palette ? 1 : 0 },
          uColor: { value: new THREE.Color(accent) },
          uColorB: { value: new THREE.Color(palette?.secondary ?? accent) },
          uTint: { value: new THREE.Color(palette?.tint ?? "#122019") },
          uLightTint: { value: new THREE.Color(palette?.tintLight ?? "#EDF3EF") },
          uEdge: { value: new THREE.Color(palette?.edge ?? (light ? "#BFD9CB" : "#85D1AA")) },
          uLabel: { value: texture },
        },
      });
    });
  }, [items, theme, locale]);

  useEffect(() => {
    return () => {
      materials.forEach((material) => {
        const texture = material.uniforms.uLabel.value as THREE.Texture | null;
        (texture?.userData.cancel as (() => void) | undefined)?.();
        texture?.dispose();
        material.dispose();
      });
    };
  }, [materials]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const progress: NarrativeProgress = progressRef.current;
    const p = progress[progressKey];
    const n = items.length;
    const time = state.clock.elapsedTime * (reducedMotion ? 0.15 : 1);

    const rise = smoothstep(0, 0.16, p);
    const fan = smoothstep(0.16, 0.4, p);
    const exit = smoothstep(0.9, 1.0, p);
    const focus = clamp((p - 0.4) / 0.5) * (n - 1);

    group.visible = rise > 0.001 && exit < 0.999;
    if (!group.visible) return;

    const camera = state.camera as THREE.PerspectiveCamera;
    const visibleHeight =
      2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.abs(camera.position.z);
    const visibleWidth = visibleHeight * camera.aspect;
    const portrait = camera.aspect < 0.95;

    const deckScale = portrait
      ? clamp((0.62 * visibleWidth) / CARD_WIDTH, 0.5, 1.0)
      : Math.min(1.1, visibleWidth / 8.4);
    const spacing = portrait ? 1.0 : 2.1;
    const depth = portrait ? 0.7 : 0.9;
    const deckY = portrait ? visibleHeight * 0.05 : 0.05;

    group.scale.setScalar(deckScale);
    group.position.y = deckY - (1 - rise) * visibleHeight * 0.95 + exit * visibleHeight * 1.15;

    const input = inputRef.current;
    const targetRotY = reducedMotion ? 0 : input.x * 0.12;
    const targetRotX = reducedMotion ? 0 : input.y * 0.06;
    group.rotation.y = damp(group.rotation.y, targetRotY, 4, delta);
    group.rotation.x = damp(group.rotation.x, targetRotX, 4, delta);

    const direction = rtl ? -1 : 1;

    items.forEach((_, index) => {
      const card = group.children[index] as THREE.Mesh | undefined;
      const material = materials[index];
      if (!card || !material) return;

      const offset = index - focus;
      const distance = Math.abs(offset);
      const front = distance < 1 ? 1 - distance : 0;

      card.position.x = offset * spacing * fan * direction;
      card.position.y = (1 - fan) * index * 0.05 - Math.min(distance, 3) * 0.05 * fan;
      card.position.z =
        -Math.min(distance, 3) * depth * fan - (1 - fan) * index * 0.05 + front * 0.5 * fan;
      card.rotation.y = -clamp(offset, -2.5, 2.5) * 0.36 * fan * direction;
      card.rotation.z = -(1 - fan) * index * 0.018 - offset * 0.015 * fan * direction;
      const scale = lerp(1, 1 + front * 0.1 - Math.min(distance, 2) * 0.03, fan);
      card.scale.setScalar(scale);

      material.uniforms.uTime.value = time;
      material.uniforms.uActive.value = lerp(1, 1 - Math.min(distance, 1) * 0.6, fan);
      material.uniforms.uOpacity.value = 1 - exit;
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {items.map((item, index) => (
        <mesh
          key={item.id}
          geometry={geometry}
          material={materials[index]}
          position={[0, 0, 0]}
        />
      ))}
    </group>
  );
}
