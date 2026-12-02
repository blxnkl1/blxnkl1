/**
 * Shaders for the hero organism, adapted from `docs/green-organism.html`.
 *
 * One draw call renders every particle. All deformation, lighting and the
 * touch response happen in the vertex shader, so per-frame CPU work is constant
 * regardless of particle count.
 *
 * Changes from the reference:
 *  - colours, alpha, glow and back-face shading are theme uniforms;
 *  - the 48-slot trail loop is shortened to TRAIL_CAPACITY and exits early once
 *    the compacted active-trail count is reached (the trail is compacted on the
 *    CPU before upload, so empty slots never cost per-particle work);
 *  - projection maps straight to the hero slot in clip space, which lets the
 *    organism be framed independently of the shared narrative camera;
 *  - `uIntro` fades the body in under the existing loader.
 */

import { TRAIL_CAPACITY } from "./organismConfig";

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float hash(float n){ return fract(sin(n) * 43758.5453123); }
`;

export const ORGANISM_VERTEX = /* glsl */ `
precision highp float;

attribute float aRand;

uniform mat3 uRot;
uniform vec2 uScale;
uniform vec2 uOffset;
uniform float uPx;
uniform float uTime;
uniform vec4 uTrail[${TRAIL_CAPACITY}];
uniform int uTrailCount;
uniform float uIntro;
uniform float uOpacity;
uniform float uLight;
uniform float uBackMin;
uniform float uGlow;
// 0 on the cheapest adaptive tiers: drops the finest noise octave and the
// secondary glow pass. The body's shape, framing and density are unchanged.
uniform float uDetail;
uniform vec3 uShadow;
uniform vec3 uMid;
uniform vec3 uHi;

varying vec3 vCol;
varying float vAlpha;

${NOISE}

// Living surface: folds drift, breathe and ripple over time.
float radiusAt(vec3 d){
  float t = uTime;
  float lobe = snoise(d * 0.95 + vec3(3.1, t * 0.06, 1.0));
  vec3 w = vec3(
    snoise(d * 1.15 + vec3(1.7, 0.0, t * 0.08)),
    snoise(d * 1.15 + vec3(5.3, t * 0.08, 0.0)),
    snoise(d * 1.15 + vec3(0.0, 8.9, t * 0.08))) * 0.55;
  vec3 q = d * 1.55 + w;
  float n = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    if (i == 3 && uDetail < 0.5) break;
    n += a * (1.0 - abs(snoise(q + vec3(0.0, t * 0.07 * float(i + 1), 0.0))));
    q = q * 2.03 + 0.7;
    a *= 0.5;
  }
  float r = 0.50 + 0.62 * n + 0.34 * lobe;
  r *= 1.0 + 0.035 * sin(t * 0.9 + lobe * 4.0);                        // breathing
  r += 0.04 * n * sin(dot(d, vec3(0.6, 0.5, 0.6)) * 7.0 - t * 1.6);   // travelling ripples
  return r;
}
vec3 surf(vec3 d){ return d * radiusAt(d) * 0.6; }

void main(){
  vec3 d0 = normalize(position);

  // Surface flow: particles crawl across the body so patterns never loop.
  vec3 c = vec3(
    snoise(d0 * 2.4 + vec3(0.0, 0.0, uTime * 0.25)),
    snoise(d0 * 2.4 + vec3(7.0, 3.0, uTime * 0.25)),
    snoise(d0 * 2.4 + vec3(2.0, 9.0, uTime * 0.25)));
  vec3 d = normalize(d0 + c * 0.10);

  // Thin, see-through regions drift too.
  float h = snoise(d * 1.9 + vec3(9.0, 0.0, uTime * 0.05));
  float flap = smoothstep(0.15, 0.85, d.x * 0.9 + d.y * 0.55 - d.z * 0.2);
  float micro = snoise(d * 22.0 + vec3(2.0, uTime * 0.025, 4.0));
  float cluster = smoothstep(-0.48, 0.42, micro);
  float filament = abs(snoise(d * 34.0 + vec3(0.0, 5.0, uTime * 0.04)));
  float dens = (0.84 - 0.42 * smoothstep(0.05, 0.65, h) - 0.28 * flap) * (0.48 + 0.52 * cluster);
  dens += 0.13 * (1.0 - smoothstep(0.025, 0.12, filament));
  if (aRand > dens) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vCol = vec3(0.0); vAlpha = 0.0; return; }

  float r = radiusAt(d);
  vec3 P = d * r * 0.6;

  vec3 t1 = normalize(cross(d, abs(d.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 t2 = cross(d, t1);
  float e = 0.018;
  vec3 Pa = surf(normalize(d + t1 * e));
  vec3 Pb = surf(normalize(d + t2 * e));
  vec3 n = normalize(cross(Pa - P, Pb - P));
  if (dot(n, d) < 0.0) n = -n;

  P += n * 0.008 * sin(uTime * 3.0 + aRand * 60.0);   // shimmer
  P *= 0.9 + 0.1 * uIntro;

  vec3 pr0 = uRot * P;
  vec3 nr  = normalize(uRot * n);

  // Interaction: the surface breaks apart where touched, then re-knits.
  // The trail is compacted on the CPU, so this exits after the active count.
  vec3 push = vec3(0.0);
  float wt = 0.0;
  float R2 = 0.020 * 0.020;
  float hold = 0.035 + aRand * 0.045;
  for (int i = 0; i < ${TRAIL_CAPACITY}; i++) {
    if (i >= uTrailCount) break;
    vec4 tr = uTrail[i];
    vec2 v = pr0.xy - tr.xy;
    float d2 = dot(v, v);
    if (d2 > R2 * 4.2) continue;
    float env = smoothstep(0.0, 0.025, tr.z) * (1.0 - smoothstep(hold, hold + 0.82, tr.z));
    float w = exp(-d2 / R2) * env * tr.w;
    vec2 dirv = v / (sqrt(d2) + 0.02);
    vec2 swirl = vec2(-dirv.y, dirv.x);
    push.xy += (dirv * 0.19 + swirl * 0.035) * w;
    wt += w;
  }
  wt = min(wt, 0.78);
  vec3 rnd = vec3(hash(aRand * 13.1 + 1.0), hash(aRand * 71.7 + 2.0), hash(aRand * 37.3 + 3.0)) * 2.0 - 1.0;
  vec3 disp = push * (0.5 + aRand)
            + rnd * wt * 0.026 * (0.4 + aRand)
            + nr * wt * 0.010 * (aRand - 0.20);
  vec3 pr = pr0 + disp;

  // Lighting (view space, key light upper-left).
  vec3 L = normalize(vec3(-0.45, 0.55, 0.75));
  float diff = max(dot(nr, L), 0.0);
  float rim  = pow(1.0 - max(nr.z, 0.0), 2.0);
  float cav  = smoothstep(0.55, 1.25, r);
  vec2 sp = pr0.xy - vec2(-0.12, 0.05);
  float spot = exp(-dot(sp, sp) * 1.6);

  float lit = (0.08 + 1.05 * pow(diff, 1.35)) * (0.35 + 0.65 * cav) * (0.35 + 0.9 * spot);
  lit += rim * 0.10;
  lit *= 0.80 + 0.40 * aRand;
  // Slow bioluminescent pulse travelling through the body + per-dot twinkle.
  lit *= 0.86 + 0.22 * sin(dot(d, vec3(0.3, 0.8, 0.5)) * 5.0 - uTime * 1.2);
  lit *= 0.92 + 0.12 * sin(uTime * 2.0 + aRand * 80.0);
  float cellGlow = 0.0;
  float filamentGlow = 0.0;
  if (uDetail > 0.5) {
    cellGlow = smoothstep(0.55, 0.95, snoise(d * 18.0 + vec3(4.0, 0.0, uTime * 0.06)));
    filamentGlow = 1.0 - smoothstep(0.02, 0.16, abs(snoise(d * 38.0 + vec3(0.0, uTime * 0.04, 7.0))));
  }
  lit += (cellGlow * 0.24 + filamentGlow * 0.18) * uGlow;

  vec3 col = mix(uShadow, uMid, smoothstep(0.0, 0.55, lit));
  col = mix(col, uHi, smoothstep(0.5, 1.1, lit));
  col *= 0.35 + 0.95 * smoothstep(0.0, 0.5, lit + 0.12);

  float back = smoothstep(-0.25, 0.1, nr.z);
  col *= mix(uBackMin, 1.0, back);

  // Excited particles flare bright.
  col = mix(col, mix(vec3(0.55, 1.0, 0.65), uHi, uLight), clamp(wt, 0.0, 1.0) * 0.65);
  vCol = col;
  vAlpha = (0.36 + 0.54 * aRand + cellGlow * 0.10) * uOpacity * uIntro;

  float persp = 1.0 - pr.z * 0.12;
  gl_Position = vec4(pr.x * uScale.x + uOffset.x, pr.y * uScale.y + uOffset.y, -pr.z * 0.5, persp);
  gl_PointSize = max(1.0, uPx * (0.38 + 1.08 * aRand) * (1.0 + 0.18 * clamp(wt, 0.0, 1.0)) / persp);
}
`;

export const ORGANISM_FRAGMENT = /* glsl */ `
precision mediump float;

varying vec3 vCol;
varying float vAlpha;

void main(){
  if (vCol.g <= 0.0) discard;
  float r = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.24, 0.50, r);
  if (alpha < 0.015) discard;
  gl_FragColor = vec4(vCol, alpha * vAlpha);
}
`;

/**
 * Compile/link probe used once on mount. Three logs shader failures itself, but
 * this lets the component fall back quietly instead of leaving the loader
 * waiting on a canvas that will never draw.
 */
export function validateOrganismProgram(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
): string | null {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return { shader: null, error: "could not create shader" };
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader) ?? "shader compile failed";
      gl.deleteShader(shader);
      return { shader: null, error };
    }
    return { shader, error: null };
  };

  // Three prepends its standard attributes for ShaderMaterial; the probe has
  // to mirror that prefix or `position` is undeclared here.
  const vertex = compile(gl.VERTEX_SHADER, `attribute vec3 position;\n${ORGANISM_VERTEX}`);
  const fragment = compile(gl.FRAGMENT_SHADER, ORGANISM_FRAGMENT);
  let error: string | null = vertex.error ?? fragment.error;

  if (!error && vertex.shader && fragment.shader) {
    const program = gl.createProgram();
    if (!program) {
      error = "could not create program";
    } else {
      gl.attachShader(program, vertex.shader);
      gl.attachShader(program, fragment.shader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        error = gl.getProgramInfoLog(program) ?? "program link failed";
      }
      gl.deleteProgram(program);
    }
  }

  if (vertex.shader) gl.deleteShader(vertex.shader);
  if (fragment.shader) gl.deleteShader(fragment.shader);
  return error;
}
