"use client";

/*
 * react-hooks/immutability is disabled for this file on purpose:
 *  - THREE.BufferGeometry / ShaderMaterial / uniforms are imperative GPU
 *    resources owned by react-three-fiber. They must be mutated inside
 *    useFrame and effects; treating them as immutable React data would make the
 *    particle field impossible to animate.
 * Capability detection reads browser-only APIs (matchMedia, canvas context) in
 * lazy state initialisers; this component is only ever loaded with `ssr: false`,
 * so no server-rendered markup can drift.
 */
/* eslint-disable react-hooks/immutability */

import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  SHAPE_HALF_HEIGHT,
  SHAPE_HALF_WIDTH,
  createSeedBuffer,
  createShapeBuffer,
  type ParticleShape,
} from "@/lib/particles/shapes";
import { useResolvedTheme, type ResolvedTheme } from "@/components/system/useResolvedTheme";
import { StaticFallbackLayers } from "@/components/visual/ParticleFallback";
import {
  RENDER_BUDGETS,
  readRenderQualitySignals,
  resolveRenderQuality,
  type RenderQuality,
} from "@/lib/renderQuality";

/**
 * blxnkl1 particle field.
 *
 * The original implementation morphed up to 500k particles per frame on the CPU.
 * This version keeps the same architecture (one r3f canvas, one THREE.Points,
 * procedural shape buffers, scroll-driven transitions) but performs the morph
 * on the GPU: `position` holds the current shape, `aEnd` the next one, and
 * `uMorph` blends between them. Per-frame JS work is constant regardless of
 * particle count.
 *
 * Performance guards: adaptive particle count, capped DPR, rendering paused when
 * the field is off-screen or the tab is hidden, reduced-motion opt-out, and a
 * WebGL failure fallback. The field is decorative and hidden from assistive
 * technology — it must never gate content.
 */

const vertexShader = /* glsl */ `
  attribute vec3 aEnd;
  attribute float aSeed;

  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uDrift;

  varying float vSeed;

  void main() {
    vec3 p = mix(position, aEnd, uMorph);
    float phase = aSeed * 6.28318;
    p.x += sin(uTime * 0.42 + phase) * uDrift;
    p.y += cos(uTime * 0.37 + phase * 1.7) * uDrift;
    p.z += sin(uTime * 0.29 + phase * 2.3) * uDrift * 0.6;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * uPixelRatio * (16.0 / max(6.0, -mv.z));
    gl_Position = projectionMatrix * mv;

    vSeed = aSeed;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;

  varying float vSeed;

  void main() {
    vec2 coord = gl_PointCoord - 0.5;
    float dist = dot(coord, coord);
    if (dist > 0.25) discard;

    float alpha = smoothstep(0.25, 0.02, dist);
    vec3 colour = mix(uColorA, uColorB, vSeed);
    gl_FragColor = vec4(colour, alpha * uOpacity);
  }
`;

interface ParticleFieldProps {
  /** Shapes in scroll order (first shape is the resting state). */
  shapes: ParticleShape[];
  /** Scroll progress (0..1) where each shape takes over. Defaults to equal bands. */
  scrollStops?: number[];
  /**
   * `hero` composes the field as a frame beside the homepage copy (fitted to the
   * bracket width so the symbol keeps its proportion while morphing).
   * `ambient` fits the actual formation and is dimmer, for interior page
   * headers where body copy sits over it.
   */
  variant?: "hero" | "ambient";
  className?: string;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Ambient field density from the shared render-quality profile. The narrow
 * breakpoints keep the approved phone/tablet densities for capable devices and
 * only scale them down for constrained or reduced-motion profiles.
 */
function chooseParticleCount(reducedMotion: boolean, quality: RenderQuality): number {
  if (typeof window === "undefined") return 16000;
  const width = window.innerWidth;
  const scale =
    quality === "minimal" ? 0.5 : quality === "performance" ? 0.7 : 1;

  let count: number;
  if (width < 640) count = Math.round(7000 * scale);
  else if (width < 1024) count = Math.round(14000 * scale);
  else count = RENDER_BUDGETS[quality].fieldCount;

  // Reduced motion already resolves to the lighter profile; take one more
  // modest cut rather than stacking a second heavy reduction, so the static
  // formation still reads as the brand mark instead of near-empty dust.
  return reducedMotion ? Math.round(count * 0.6) : count;
}

function readThemeTokens(theme: ResolvedTheme) {
  if (typeof window === "undefined") {
    return { a: "#55e6b7", b: "#a9ffe0", opacity: 0.9, size: 2.4 };
  }
  const styles = getComputedStyle(document.documentElement);
  const a = styles.getPropertyValue("--particle").trim() || (theme === "light" ? "#1a7a56" : "#55e6b7");
  const b = styles.getPropertyValue("--particle-alt").trim() || (theme === "light" ? "#0e7a53" : "#a9ffe0");
  const opacity = Number.parseFloat(styles.getPropertyValue("--particle-opacity")) || 0.9;
  // Point size is a theme token too, so light/dark visibility is tuned in CSS
  // alongside the colours instead of in a second place here.
  const size = Number.parseFloat(styles.getPropertyValue("--particle-size")) || 2.4;
  return { a, b, opacity, size };
}

function ParticleScene({
  shapes: shapeList,
  scrollStops,
  count,
  reducedMotion,
  theme,
  rtl,
  variant,
  active,
  onFirstFrame,
}: {
  shapes: ParticleShape[];
  scrollStops?: number[];
  count: number;
  reducedMotion: boolean;
  theme: ResolvedTheme;
  /** Mirrors the composition so the symbol sits away from the reading column. */
  rtl: boolean;
  variant: "hero" | "ambient";
  active: boolean;
  /** Fires once the scene has actually drawn a frame, so the static fallback
   * can hand over to the particle field. */
  onFirstFrame?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const morphRef = useRef(0);
  const targetRef = useRef(0);
  const fromRef = useRef(0);
  const framesRef = useRef(0);
  const reportedRef = useRef(false);
  const { size, invalidate } = useThree();
  const narrow = size.width < 1024;

  /** Memoise on the shape sequence, not on the caller's array identity. */
  const shapeKey = shapeList.join("|");
  const shapes = useMemo(() => shapeKey.split("|") as ParticleShape[], [shapeKey]);

  /** One buffer per shape; generated once per count. */
  const shapeBuffers = useMemo(() => {
    const map = new Map<ParticleShape, Float32Array>();
    for (const shape of shapes) map.set(shape, createShapeBuffer(shape, count));
    return map;
  }, [shapes, count]);

  const geometry = useMemo(() => {
    const initial = (shapeBuffers.get(shapes[0]) ?? createShapeBuffer("brackets", count)).slice();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(initial, 3));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(initial.slice(), 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(createSeedBuffer(count), 1));
    // Shape swaps change the bounds; skip per-frame frustum recalculation.
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 80);
    return geo;
  }, [shapeBuffers, shapes, count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uMorph: { value: 0 },
          uTime: { value: 0 },
          uSize: { value: 2.4 },
          uPixelRatio: { value: 1 },
          uDrift: { value: reducedMotion ? 0 : 0.055 },
          uColorA: { value: new THREE.Color("#55e6b7") },
          uColorB: { value: new THREE.Color("#a9ffe0") },
          uOpacity: { value: 0.9 },
        },
      }),
    // Uniforms are refreshed by the theme effect; rebuilding on every theme
    // change would reset the morph, so the material is intentionally stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  /** Theme-aware colours, opacity, blending and particle size. */
  useEffect(() => {
    const tokens = readThemeTokens(theme);
    const uniforms = material.uniforms;
    (uniforms.uColorA.value as THREE.Color).set(tokens.a);
    (uniforms.uColorB.value as THREE.Color).set(tokens.b);
    // The field is a backdrop: full strength would put bright points underneath
    // body copy (and Persian type sits on the opposite side of the grid), so it
    // is deliberately dialled down from the token value.
    const factor = variant === "hero" ? 0.72 : 0.34;
    const narrowFactor = variant === "hero" ? 0.26 : 0.14;
    uniforms.uOpacity.value = tokens.opacity * (window.innerWidth < 1024 ? narrowFactor : factor);
    uniforms.uSize.value = tokens.size;
    material.blending = theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending;
    material.needsUpdate = true;
    // The canvas may be in demand mode (reduced motion); request one frame so
    // the new colours are actually drawn.
    invalidate();
  }, [theme, material, invalidate, variant]);

  /** Device pixel ratio for point sizing (capped, matching the Canvas dpr). */
  useEffect(() => {
    material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
  }, [material]);

  /**
   * Demand-mode canvases (reduced motion) only draw on request: one frame on
   * mount, one after the reduced-motion flags settle, and one per resize.
   */
  useEffect(() => {
    invalidate();
    const frame = requestAnimationFrame(() => invalidate());
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion, active, size.width, size.height, invalidate]);

  /** Limited pointer parallax, tracked on the window because the field is inert. */
  useEffect(() => {
    if (reducedMotion) return;
    const onPointer = (event: PointerEvent) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => window.removeEventListener("pointermove", onPointer);
  }, [reducedMotion]);

  /** Scroll-aware shape sequencing (home page). */
  useEffect(() => {
    if (reducedMotion || shapes.length < 2) return;
    const stops = scrollStops ?? shapes.map((_, index) => index / shapes.length);
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / scrollable));
      let nextIndex = 0;
      for (let i = 0; i < stops.length; i += 1) {
        if (progress >= stops[i]) nextIndex = i;
      }
      targetRef.current = Math.min(nextIndex, shapes.length - 1);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion, shapes, scrollStops]);

  /** Dispose GPU resources when the field unmounts. */
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const target = targetRef.current;

    // Report after a few frames so the fallback only fades once real pixels
    // have been produced, not merely once the canvas element exists.
    if (!reportedRef.current && onFirstFrame) {
      framesRef.current += 1;
      if (framesRef.current >= 3) {
        reportedRef.current = true;
        onFirstFrame();
      }
    }

    if (target !== fromRef.current) {
      // Bake the currently displayed interpolation into `position`, then point
      // `aEnd` at the next shape so the transition continues without a jump.
      const positionAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
      const endAttr = geometry.getAttribute("aEnd") as THREE.BufferAttribute;
      const positions = positionAttr.array as Float32Array;
      const ends = endAttr.array as Float32Array;
      const currentMorph = material.uniforms.uMorph.value as number;

      for (let i = 0; i < positions.length; i += 1) {
        positions[i] += (ends[i] - positions[i]) * currentMorph;
      }
      positionAttr.needsUpdate = true;

      const nextShape = shapeBuffers.get(shapes[target]);
      if (nextShape) {
        ends.set(nextShape);
        endAttr.needsUpdate = true;
      }

      morphRef.current = 0;
      fromRef.current = target;
    }

    const speed = reducedMotion ? 20 : 1.5;
    morphRef.current = Math.min(1, morphRef.current + delta * speed);
    material.uniforms.uMorph.value = easeOutCubic(morphRef.current);
    if (!reducedMotion) material.uniforms.uTime.value = state.clock.elapsedTime;

    const group = groupRef.current;
    if (!group) return;

    /**
     * Framing is derived from the live camera, not hard-coded pixel offsets, so
     * the brackets never clip at the viewport edge: their half-width is 6.4
     * world units, so they are scaled to fit the free area between the text
     * column and the right margin, then centred in it.
     */
    const camera = state.camera as THREE.PerspectiveCamera;
    const halfVisible =
      Math.tan((camera.fov * Math.PI) / 360) * Math.abs(camera.position.z) * camera.aspect;
    const actualHalf = Math.max(...shapes.map((shape) => SHAPE_HALF_WIDTH[shape]));
    const actualHeight = Math.max(...shapes.map((shape) => SHAPE_HALF_HEIGHT[shape]));
    // The hero keeps the bracket proportion while morphing; ambient fields fit
    // whatever formation is on screen so nothing is cropped.
    const shapeHalf = variant === "hero" ? SHAPE_HALF_WIDTH.brackets : actualHalf;
    const halfVisibleHeight =
      Math.tan((camera.fov * Math.PI) / 360) * Math.abs(camera.position.z);
    const rightMargin = variant === "hero" ? 0.94 : 0.88;
    const fittedScale = Math.min(
      1,
      Math.max(0.5, (halfVisible * rightMargin - 0.9) / (2 * shapeHalf)),
      (halfVisibleHeight * (variant === "hero" ? 0.9 : 0.8)) / actualHeight,
    );
    // On phones the symbol becomes a watermark behind the copy: it must stay
    // recognisable without sitting under the headline at full strength.
    const narrowScale = Math.min(0.6, (halfVisible * 0.62) / SHAPE_HALF_WIDTH.brackets);
    const targetScale = narrow ? narrowScale : fittedScale;
    const targetX = narrow ? 0 : ((0.9 + halfVisible * rightMargin) / 2) * (rtl ? -1 : 1);
    const targetY = narrow ? 0.6 : 0;

    // Reduced motion runs a demand-mode canvas: animating the framing would
    // leave the field stuck mid-transition, so it is applied outright.
    if (reducedMotion) {
      group.position.x = targetX;
      group.position.y = targetY;
      group.scale.setScalar(targetScale);
    } else {
      group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, 0.04);
      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, 0.04);
      group.scale.x = THREE.MathUtils.lerp(group.scale.x, targetScale, 0.05);
      group.scale.y = group.scale.x;
      group.scale.z = group.scale.x;
    }

    if (!reducedMotion) {
      const rotationX = -pointerRef.current.y * 0.07 + 0.05;
      const rotationY = pointerRef.current.x * 0.16 + 0.2;
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, rotationX, 0.03);
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, rotationY, 0.03);
      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, Math.sin(state.clock.elapsedTime * 0.08) * 0.03, 0.02);
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} visible={active} />
    </group>
  );
}

class CanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function ParticleField({
  shapes,
  scrollStops,
  variant = "ambient",
  className = "",
  onRendered,
}: ParticleFieldProps & { onRendered?: () => void }) {
  const theme = useResolvedTheme();
  // This component is dynamically imported with `ssr: false`, so the browser
  // APIs below are safe to read during the first render. Doing the capability
  // probe synchronously avoids an extra render pass and starts the canvas a
  // frame sooner.
  const [rtl] = useState(() => typeof document !== "undefined" && document.documentElement.dir === "rtl");
  const [reducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [webgl] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const probe = document.createElement("canvas");
      return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
    } catch {
      return false;
    }
  });
  const [quality] = useState(() => resolveRenderQuality(readRenderQualitySignals()));
  const [count] = useState(() => chooseParticleCount(reducedMotion, quality));
  const [active, setActive] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);

  /**
   * Pause rendering when the tab is hidden or the visitor has scrolled well past
   * the field. The canvas is fixed, so an IntersectionObserver would always
   * report it as visible — scroll depth is the meaningful signal here.
   */
  useEffect(() => {
    let pageVisible = document.visibilityState === "visible";
    let nearTop = true;
    let frame = 0;
    const sync = () => setActive(pageVisible && nearTop);

    const measure = () => {
      frame = 0;
      nearTop = window.scrollY < window.innerHeight * 2.2;
      sync();
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      sync();
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const showCanvas = webgl && count > 0;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      role="presentation"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${
        variant === "ambient" ? "particle-mask" : ""
      } ${className}`}
    >
      {showCanvas ? (
        <CanvasBoundary fallback={<StaticFallbackLayers />}>
          <Canvas
            camera={{ position: [0, 0, 20], fov: 45 }}
            dpr={[1, RENDER_BUDGETS[quality].dprCap]}
            frameloop={active && !reducedMotion ? "always" : "demand"}
            gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
            onCreated={({ gl }) => gl.setClearAlpha(0)}
          >
            <ParticleScene
              shapes={shapes}
              scrollStops={scrollStops}
              count={count}
              reducedMotion={reducedMotion}
              theme={theme}
              rtl={rtl}
              variant={variant}
              active={active}
              onFirstFrame={onRendered}
            />
          </Canvas>
        </CanvasBoundary>
      ) : (
        <StaticFallbackLayers />
      )}
      <div className="absolute inset-0 hero-fade" />
    </div>
  );
}
