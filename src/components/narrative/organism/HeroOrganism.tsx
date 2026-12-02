"use client";

/*
 * react-hooks/immutability is disabled for this file on purpose:
 *  - THREE.BufferGeometry / ShaderMaterial / uniforms are imperative GPU
 *    resources owned by react-three-fiber. They must be mutated inside
 *    useFrame and effects; treating them as immutable React data would make the
 *    living surface impossible to animate.
 * The component only ever mounts inside the client-only narrative canvas.
 */
/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, damp, easeOutCubic, smoothstep } from "../math";
import type { NarrativeProgressRef } from "../scroll";
import type { SceneInput } from "../scene/useSceneInput";
import {
  ORGANISM_PALETTES,
  ORGANISM_TIERS,
  OrganismQualityController,
  TRAIL_CAPACITY,
  computeOrganismLayout,
  detectOrganismCapability,
  type OrganismLayout,
  type OrganismTier,
} from "./organismConfig";
import { ORGANISM_FRAGMENT, ORGANISM_VERTEX, validateOrganismProgram } from "./organismShaders";
import { OrganismTrail } from "./organismTrail";

interface HeroOrganismProps {
  progressRef: NarrativeProgressRef;
  inputRef: React.MutableRefObject<SceneInput>;
  theme: "dark" | "light";
  reducedMotion: boolean;
  rtl: boolean;
  /** Fires after the organism has drawn real frames, so the loader can hand over. */
  onFirstFrame?: () => void;
}

/**
 * Builds the unit-sphere directions every particle is extruded along. Using a
 * seeded LCG keeps every quality tier a subsample of the same body: changing
 * density never reshapes or jumps the organism.
 */
function buildOrganismGeometry(count: number): THREE.BufferGeometry {
  const directions = new Float32Array(count * 3);
  const random = new Float32Array(count);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i += 1) {
    const z = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const ring = Math.sqrt(Math.max(0, 1 - z * z));
    const i3 = i * 3;
    directions[i3] = Math.cos(theta) * ring;
    directions[i3 + 1] = Math.sin(theta) * ring;
    directions[i3 + 2] = z;
    random[i] = rand();
  }

  const geometry = new THREE.BufferGeometry();
  // `position` doubles as the direction attribute so three knows the draw count.
  geometry.setAttribute("position", new THREE.BufferAttribute(directions, 3));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(random, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1.5);
  return geometry;
}

export default function HeroOrganism({
  progressRef,
  inputRef,
  theme,
  reducedMotion,
  rtl,
  onFirstFrame,
}: HeroOrganismProps) {
  const { gl, setDpr, invalidate } = useThree();
  const [capability] = useState(detectOrganismCapability);
  const [tier, setTier] = useState<OrganismTier>(capability.start);
  const [trail] = useState(() => new OrganismTrail());
  const [quality] = useState(() => new OrganismQualityController(capability));

  const count = ORGANISM_TIERS[tier].count;
  const palette = ORGANISM_PALETTES[theme];

  const pointsRef = useRef<THREE.Points>(null);
  const layoutRef = useRef<OrganismLayout | null>(null);
  const rotationRef = useRef({ yaw: 0, pitch: 0 });
  const lastInteractionRef = useRef(0);
  const firstFrameAtRef = useRef(0);
  const framesRef = useRef(0);
  const reportedRef = useRef(false);
  const shaderBrokenRef = useRef(false);
  const tierRef = useRef<OrganismTier>(tier);
  const onFirstFrameRef = useRef(onFirstFrame);

  useEffect(() => {
    onFirstFrameRef.current = onFirstFrame;
  }, [onFirstFrame]);

  const trailSlots = useMemo(
    () => Array.from({ length: TRAIL_CAPACITY }, () => new THREE.Vector4()),
    [],
  );

  const uniforms = useMemo(
    () => ({
      uRot: { value: new THREE.Matrix3() },
      uScale: { value: new THREE.Vector2(0.5, 0.5) },
      uOffset: { value: new THREE.Vector2(0, 0) },
      uPx: { value: 2 },
      uTime: { value: 0 },
      uTrail: { value: trailSlots },
      uTrailCount: { value: 0 },
      uIntro: { value: 0 },
      uOpacity: { value: 1 },
      uLight: { value: 0 },
      uBackMin: { value: 0.45 },
      uGlow: { value: 1 },
      uShadow: { value: new THREE.Color(0.0, 0.22, 0.13) },
      uMid: { value: new THREE.Color(0.05, 0.7, 0.28) },
      uHi: { value: new THREE.Color(0.42, 1.0, 0.58) },
    }),
    [trailSlots],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: ORGANISM_VERTEX,
        fragmentShader: ORGANISM_FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );

  const geometry = useMemo(() => buildOrganismGeometry(count), [count]);

  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const rotationMatrix = useMemo(() => new THREE.Matrix4(), []);

  /**
   * One extra compile/link check: a broken shader must not hang the loader.
   * The flag is imperative because it only gates the imperative points node.
   */
  useEffect(() => {
    const error = validateOrganismProgram(gl.getContext());
    if (error) {
      console.error("[hero-organism] shader validation failed:", error);
      shaderBrokenRef.current = true;
    }
  }, [gl]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  /** Theme: colours, glow and blending switch without restarting the scene. */
  useEffect(() => {
    const next = ORGANISM_PALETTES[theme];
    (uniforms.uShadow.value as THREE.Color).setRGB(...next.shadow);
    (uniforms.uMid.value as THREE.Color).setRGB(...next.mid);
    (uniforms.uHi.value as THREE.Color).setRGB(...next.hi);
    uniforms.uLight.value = next.light;
    uniforms.uBackMin.value = next.backMin;
    uniforms.uGlow.value = next.glow;
    material.blending = theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending;
    material.needsUpdate = true;
    invalidate();
  }, [theme, uniforms, material, invalidate]);

  /** Adaptive density is paired with a render-resolution step. */
  useEffect(() => {
    const devicePixelRatio = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
    const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    // Touch GPUs are fill-rate bound: cap the render resolution a little lower
    // than desktop. Additive glow reads nearly identically at 1.35, while the
    // shaded pixel count drops sharply versus native 2.5–3 DPR screens.
    const cap = coarse ? Math.min(ORGANISM_TIERS[tier].dpr, 1.35) : ORGANISM_TIERS[tier].dpr;
    setDpr(Math.max(0.75, Math.min(devicePixelRatio, cap)));
    invalidate();
  }, [tier, setDpr, invalidate]);

  /** Reduced motion runs a demand canvas: request the handful of frames it needs. */
  useEffect(() => {
    if (!reducedMotion) return;
    invalidate();
    const first = window.setTimeout(() => invalidate(), 60);
    const second = window.setTimeout(() => invalidate(), 220);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [reducedMotion, invalidate, theme]);

  /**
   * Pointer → trail. Coordinates are converted into the organism's local units
   * (the same space the vertex shader uses before rotation) and only touches on
   * the body are recorded, so text and page gestures are untouched.
   */
  useEffect(() => {
    if (reducedMotion) return;

    const toLocal = (clientX: number, clientY: number) => {
      const layout = layoutRef.current;
      if (!layout) return null;
      const ndcX = (clientX / window.innerWidth) * 2 - 1;
      const ndcY = -((clientY / window.innerHeight) * 2 - 1);
      const x = (ndcX - layout.ox) / layout.sx;
      const y = (ndcY - layout.oy) / layout.sy;
      if (Math.abs(x) > 1.2 || Math.abs(y) > 1.2) return null;
      return { x, y };
    };

    const onPointerMove = (event: PointerEvent) => {
      lastInteractionRef.current = performance.now();
      const layout = layoutRef.current;
      if (!layout || layout.visibility < 0.35) {
        trail.breakStroke();
        return;
      }
      const local = toLocal(event.clientX, event.clientY);
      if (!local) {
        trail.breakStroke();
        return;
      }
      const strength = event.pointerType === "mouse" && event.buttons === 0 ? 0.62 : 0.78;
      trail.probe(local.x, local.y, strength, performance.now() / 1000);
    };

    const onPointerDown = (event: PointerEvent) => {
      lastInteractionRef.current = performance.now();
      const local = toLocal(event.clientX, event.clientY);
      if (!local) return;
      trail.breakStroke();
      trail.probe(local.x, local.y, 0.92, performance.now() / 1000);
    };

    const endStroke = () => trail.breakStroke();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", endStroke, { passive: true });
    window.addEventListener("pointercancel", endStroke, { passive: true });
    window.addEventListener("blur", endStroke);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", endStroke);
      window.removeEventListener("pointercancel", endStroke);
      window.removeEventListener("blur", endStroke);
    };
  }, [reducedMotion, trail]);

  useFrame((state, delta) => {
    const points = pointsRef.current;
    const progress = progressRef.current;
    const nowMs = performance.now();
    if (firstFrameAtRef.current === 0) firstFrameAtRef.current = nowMs;

    const visibility = 1 - smoothstep(0.15, 0.85, progress.divisionsArrival);
    const intro = reducedMotion ? 1 : easeOutCubic(clamp((nowMs - firstFrameAtRef.current) / 1600));
    const layout = computeOrganismLayout(
      state.size.width,
      state.size.height,
      state.gl.getPixelRatio(),
      rtl,
      visibility,
    );
    layoutRef.current = layout;

    uniforms.uScale.value.set(layout.sx, layout.sy);
    uniforms.uOffset.value.set(layout.ox, layout.oy);
    uniforms.uPx.value = layout.px * palette.pointSize;
    uniforms.uOpacity.value = visibility * palette.alpha;
    uniforms.uIntro.value = intro;
    const now = nowMs / 1000;
    uniforms.uTime.value = reducedMotion ? 3.4 : now;

    if (points) {
      points.visible = !shaderBrokenRef.current && visibility > 0.004 && intro > 0.002;
    }

    if (points?.visible) {
      if (reducedMotion) {
        trail.clear();
        uniforms.uTrailCount.value = 0;
      } else {
        uniforms.uTrailCount.value = trail.writeTo(trailSlots, now);
      }
    } else {
      uniforms.uTrailCount.value = 0;
    }

    const smooth = rotationRef.current;
    const input = inputRef.current;
    if (!reducedMotion) {
      const tilting = input.coarse && Math.abs(input.tiltX) + Math.abs(input.tiltY) > 0.08;
      const interacting = nowMs - lastInteractionRef.current < 2600 || tilting;
      const targetX = interacting
        ? input.coarse
          ? input.tiltX * 0.7 + input.pointerX * 0.3
          : input.pointerX
        : 0;
      const targetY = interacting
        ? input.coarse
          ? input.tiltY * 0.7 + input.pointerY * 0.3
          : input.pointerY
        : 0;
      smooth.yaw = damp(smooth.yaw, clamp(targetX, -1, 1) * 0.22, 2.4, delta);
      smooth.pitch = damp(smooth.pitch, clamp(targetY, -1, 1) * 0.14, 2.4, delta);
    } else {
      smooth.yaw = 0;
      smooth.pitch = 0;
    }

    const yaw = -0.55 + (reducedMotion ? 0 : now * 0.012) + smooth.yaw;
    const pitch = 0.12 + smooth.pitch + (reducedMotion ? 0 : Math.sin(now * 0.22) * 0.008);
    euler.set(pitch, yaw, -0.08, "YXZ");
    rotationMatrix.makeRotationFromEuler(euler);
    uniforms.uRot.value.setFromMatrix4(rotationMatrix);

    /** Measure only real, visible animation frames. */
    if (!reducedMotion && points?.visible && document.visibilityState === "visible") {
      const next = quality.sample(delta * 1000, nowMs);
      if (next && next !== tierRef.current) {
        tierRef.current = next;
        setTier(next);
      }
    }

    if (!reportedRef.current && onFirstFrameRef.current) {
      framesRef.current += 1;
      if (framesRef.current >= (reducedMotion ? 1 : 3)) {
        reportedRef.current = true;
        onFirstFrameRef.current();
      }
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
