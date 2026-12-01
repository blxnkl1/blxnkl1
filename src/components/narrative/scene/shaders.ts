/** Simplex noise (Ashima / Stefan Gustavson), shared by the sphere and terrain. */
export const SIMPLEX_NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

/**
 * Cinematic hourglass transition (additive; reuses the same particle buffer).
 * `uTransition` is the SINGLE authoritative scroll progress (0..1); hourglass
 * formation + directional `flow` are derived from it (+ `uDirection`);
 * `uAspect` adapts to portrait; `uQuality` simplifies on weak hardware.
 *
 * Shape (refinement of the previous sharp two-cone form): NO sharp triangular
 * silhouette, NO pointed tips; smooth curved bodies (smoothstep widening); a
 * short smooth rounded tube-like throat (constant radius + short length) not a
 * pinched vertex; gradual upper-body -> central-channel -> lower-body blend;
 * soft rounded rims; continuous particle distribution. flow is SIGNED:
 * +down / -up through the same smooth channel (bidirectional). Constants mirror
 * src/components/narrative/transition/hourglass.ts.
 */
export const GALAXY_HOURGLASS = /* glsl */ `
const float HG_HALF_HEIGHT = 2.40;
const float HG_RIM = 1.55;
const float HG_WAIST = 0.34;      // smooth cylindrical throat, not a point
const float HG_THROAT = 0.20;     // short constant-radius channel (normalised)
const float HG_RIM_EDGE = 0.90;   // body fully widened by here (room to round)
const float HG_END_ROUND = 0.12;  // soft rounding at top/bottom rims
const float HG_DEPTH = 0.22;
const float HG_FLOW = 0.5;        // baseline recycle rate (matches HOURGLASS.flowRate)

float hgHash(float x){ return fract(sin(x) * 43758.5453); }

float hgSmooth(float e0, float e1, float x){
  float t = clamp((x - e0) / max(e1 - e0, 1e-5), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

// smooth body radius for normalised height a=|y|/halfHeight in [0,1]; not a cone
float hgRadius(float a){
  float t = hgSmooth(HG_THROAT, HG_RIM_EDGE, a);
  float body = HG_WAIST + (HG_RIM - HG_WAIST) * t;
  float endRound = 1.0 - HG_END_ROUND * hgSmooth(HG_RIM_EDGE, 1.0, a);
  return body * endRound;
}

vec3 hourglassTarget(float ph, float flow, float aspect, float scale, float scaleY){
  float rnd1 = hgHash(ph * 12.9898 + 78.233);
  float rnd2 = hgHash(ph * 78.233 + 3.14159 + 11.135);
  float rnd3 = hgHash(ph * 39.425 + 1.713 + 2.0);
  float rnd4 = hgHash(ph * 11.834 + 9.271 + 4.0);

  float span = HG_HALF_HEIGHT * 2.0;
  // SIGNED flow: +down / -up through the same smooth cylindrical waist
  float v = fract(rnd1 + flow * HG_FLOW + rnd4 * 0.04);
  float yUnit = 0.5 - v;
  // VERTICAL extent uses independent scaleY; horizontal width uses scale.
  // Increasing height never widens the central waist; NOT a uniform scale.
  float y = yUnit * span * scaleY;

  float a = abs(yUnit) * 2.0;
  float width = hgRadius(a) * scale;

  float angle = rnd3 * 6.28318;
  float radius = sqrt(rnd2) * width;
  float x = cos(angle) * radius;
  float z = sin(angle) * radius * HG_DEPTH + (hgHash(ph * 5.123 + 9.0) - 0.5) * 0.06 * scale;

  // portrait narrowing + horizontal fit (horizontal only)
  float portrait = step(aspect, 1.0);
  x *= mix(1.0, 0.62 + aspect * 0.3, portrait);
  return vec3(x, y, z);
}
`;

export const GALAXY_VERTEX = /* glsl */ `
attribute float aSize;
attribute float aPhase;

uniform float uTime;
uniform float uPixelRatio;
uniform float uDrift;

// cinematic hourglass transition — SINGLE authoritative progress value.
// uTransition = normalized scroll progress p in [0,1] (0 start .. 1 destination);
// everything else is derived from it. p = 0 outside active transitions.
uniform float uTransition;      // 0..1 scroll progress (authoritative)
uniform float uDirection;       // +1 down / -1 up through the waist
uniform float uReducedMotion;   // 1 = no hourglass morph (reduced motion)
uniform float uAspect;          // viewport width/height
uniform float uHourglassScale;  // horizontal scale
uniform float uHourglassScaleY; // vertical scale (independent; taller)
uniform float uQuality;         // 0..1 shader simplification
uniform float uDriftScale;      // secondary-drift multiplier
uniform float uSecondary;       // secondary effects on/off

varying float vTwinkle;

${GALAXY_HOURGLASS}

// phase distribution keyed on actual scroll progress p (not elapsed time)
const float P_CONVERGE_END = 0.3;
const float P_FLOW_END = 0.7;
const float HG_FLOW_TOTAL = 1.0;   // scroll-keyed recycles through the waist

float hgSmoothP(float e0, float e1, float x){
  float t = clamp((x - e0) / max(e1 - e0, 1e-5), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main(){
  vec3 p = position;
  float phase = aPhase * 6.28318;

  float tP = clamp(uTransition, 0.0, 1.0);
  // hourglass formation: converge 0->0.3, hold 0.3..0.7, disperse 0.7->1.0
  float hg = hgSmoothP(0.0, P_CONVERGE_END, tP) * (1.0 - hgSmoothP(P_FLOW_END, 1.0, tP));
  float hourglass = uReducedMotion > 0.5 ? 0.0 : hg;
  // directional flow through the smooth tube; signed by navigation direction
  float flow = uReducedMotion > 0.5 ? 0.0 : uDirection * tP * HG_FLOW_TOTAL;

  // organic drift is suppressed as the hourglass forms + on weak hardware
  float drift = uDrift * (1.0 - hourglass) * mix(1.0, uQuality, hourglass) * uDriftScale;
  p.x += sin(uTime * 0.10 + phase) * drift;
  p.y += cos(uTime * 0.08 + phase * 1.7) * drift;
  p.z += sin(uTime * 0.06 + phase * 2.3) * drift * 0.5;

  if (hourglass > 0.0001) {
    vec3 hgv = hourglassTarget(phase, flow, uAspect, uHourglassScale, uHourglassScaleY);
    p = mix(p, hgv, hourglass);
  }

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vTwinkle = mix(0.5, 0.5 + 0.5 * sin(uTime * (0.35 + aSize * 0.45) + phase), uSecondary);
  // keep size stable inside the formation
  float sizeBoost = mix(1.0, 1.12, hourglass);
  gl_PointSize = aSize * uPixelRatio * sizeBoost * (30.0 / max(-mv.z, 2.0));
  gl_Position = projectionMatrix * mv;
}
`;

export const GALAXY_FRAGMENT = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uOpacity;
uniform float uLight;

varying float vTwinkle;

void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d >= 0.48) discard; // skip blending on empty fragments
  float a = 1.0 - smoothstep(0.04, 0.48, d);
  float sparkle = mix(0.68, 1.0, step(0.94, vTwinkle));
  vec3 colour = mix(uColorA, uColorB, step(0.985, vTwinkle));
  float brightness = 0.30 + 0.70 * vTwinkle;
  gl_FragColor = vec4(colour, a * a * uOpacity * sparkle * brightness * (uLight > 0.5 ? 0.72 : 1.0));
}
`;

/** Card shader: rounded glass plane with the approved animated pattern set. */
export const CARD_VERTEX = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const CARD_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uType;
uniform float uActive;
uniform float uOpacity;
uniform float uLight;
uniform float uDim;
uniform vec3 uColor;
uniform sampler2D uLabel;

varying vec2 vUv;

const float ASPECT = 0.72;

float hash(vec2 p){return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float sdRR(vec2 p, vec2 b, float r){vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;}

float pDots(vec2 p, float t){
  vec2 g = p * 16.0; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
  float w = 0.5 + 0.5 * sin(id.x * 0.55 + id.y * 0.4 - t * 1.4);
  float r = mix(0.06, 0.34, w);
  return 1.0 - smoothstep(r - 0.08, r, length(f));
}
float pWaves(vec2 p, float t){
  float y = p.y * 14.0 + sin(p.x * 9.0 + t * 0.8) * 0.7 + sin(p.x * 21.0 - t * 0.6) * 0.25;
  float l = abs(fract(y) - 0.5);
  return 1.0 - smoothstep(0.02, 0.12, l);
}
float pRings(vec2 p, float t){
  vec2 c = vec2(0.0, 0.1); float d = length(p - c);
  float r = abs(fract(d * 9.0 - t * 0.25) - 0.5);
  float ring = (1.0 - smoothstep(0.02, 0.07, r)) * (1.0 - smoothstep(0.1, 0.55, d));
  float a = t * 0.6;
  float o1 = 1.0 - smoothstep(0.015, 0.035, length(p - c - vec2(cos(a), sin(a)) * 0.24));
  float b = t * 0.36 + 2.0;
  float o2 = 1.0 - smoothstep(0.012, 0.03, length(p - c - vec2(cos(b), sin(b)) * 0.4));
  return clamp(ring * 0.7 + o1 + o2, 0.0, 1.0);
}
float pScan(vec2 p, float t){
  float gr = step(0.94, fract(p.y * 30.0)) * 0.35 + step(0.95, fract(p.x * 22.0)) * 0.35;
  float sw = 1.0 - smoothstep(0.0, 0.12, abs(p.y - (fract(t * 0.12) * 1.2 - 0.6)));
  return clamp(gr + sw, 0.0, 1.0);
}
float pLattice(vec2 p, float t){
  vec2 g = p * 7.0; vec2 id = floor(g); vec2 f = fract(g);
  vec2 n = 0.5 + 0.32 * vec2(sin(t * 0.5 + hash(id) * 6.28), cos(t * 0.4 + hash(id + 3.0) * 6.28));
  float node = 1.0 - smoothstep(0.05, 0.10, length(f - n));
  float gr = step(0.97, f.x) + step(0.97, f.y);
  return clamp(node + gr * 0.25, 0.0, 1.0);
}
float pCircles(vec2 p, float t){
  vec2 o = vec2(0.0, 0.1);
  vec2 c0 = vec2(sin(t * 0.3), cos(t * 0.27)) * 0.12 + o;
  vec2 c1 = vec2(sin(t * 0.3 + 2.1), cos(t * 0.27 + 1.7)) * 0.12 + o;
  vec2 c2 = vec2(sin(t * 0.3 + 4.2), cos(t * 0.27 + 3.4)) * 0.12 + o;
  float a = 1.0 - smoothstep(0.004, 0.014, abs(length(p - c0) - 0.2));
  a += 1.0 - smoothstep(0.004, 0.014, abs(length(p - c1) - 0.2));
  a += 1.0 - smoothstep(0.004, 0.014, abs(length(p - c2) - 0.2));
  return clamp(a, 0.0, 1.0);
}
float pTiles(vec2 p, float t){
  vec2 g = p * vec2(5.0, 7.0); vec2 id = floor(g); vec2 f = fract(g);
  float box = step(0.08, f.x) * step(f.x, 0.92) * step(0.08, f.y) * step(f.y, 0.92);
  float pulse = 0.5 + 0.5 * sin(t * 1.5 + hash(id) * 6.28);
  return box * (0.12 + 0.55 * smoothstep(0.55, 1.0, pulse));
}
float pStreaks(vec2 p, float t){
  float x = p.x * 40.0; float id = floor(x); float h = hash(vec2(id, 1.0));
  float y = fract(p.y * 0.7 + t * (0.4 + h * 1.2) + h * 5.0);
  float thin = 1.0 - smoothstep(0.03, 0.14, abs(fract(x) - 0.5));
  return thin * (1.0 - smoothstep(0.0, 0.25, y)) * step(0.4, h);
}

void main(){
  vec2 p = (vUv - 0.5) * vec2(ASPECT, 1.0);
  float d = sdRR(p, vec2(ASPECT * 0.5, 0.5), 0.06);
  if (d > 0.0) discard;

  float a = 1.0 - smoothstep(-0.006, 0.0, d);
  float t = uTime;
  float pat = 0.0;

  if (uType < 0.5) pat = pDots(p, t);
  else if (uType < 1.5) pat = pWaves(p, t);
  else if (uType < 2.5) pat = pRings(p, t);
  else if (uType < 3.5) pat = pScan(p, t);
  else if (uType < 4.5) pat = pLattice(p, t);
  else if (uType < 5.5) pat = pCircles(p, t);
  else if (uType < 6.5) pat = pTiles(p, t);
  else pat = pStreaks(p, t);

  vec3 darkBase = mix(vec3(0.025, 0.045, 0.035), vec3(0.105, 0.15, 0.12), vUv.y);
  vec3 lightBase = mix(vec3(0.92, 0.96, 0.93), vec3(0.78, 0.88, 0.82), vUv.y);
  vec3 base = mix(darkBase, lightBase, uLight);

  float rg = exp(-length(p - vec2(-0.18, 0.2)) * 2.4);
  float glassBand = pow(max(0.0, 1.0 - abs(vUv.x * 0.82 + vUv.y * 0.34 - 0.58)), 9.0);
  float reflection = pow(max(0.0, 1.0 - abs(vUv.x * 0.9 - vUv.y * 0.28 - 0.08)), 18.0);

  vec3 col = base;
  col += uColor * rg * mix(0.2, 0.14, uLight);
  col += uColor * pat * mix(0.19 + 0.43 * rg, 0.34 + 0.4 * rg, uLight);
  col += mix(vec3(0.52, 0.82, 0.68), vec3(1.0), uLight) * glassBand * mix(0.12, 0.24, uLight);
  col += mix(vec3(0.8, 1.0, 0.9), vec3(0.4, 0.55, 0.48), uLight) * reflection * 0.2;
  col = mix(col, base * mix(0.6, 0.92, uLight), (1.0 - smoothstep(0.0, 0.35, vUv.y)) * 0.7);

  vec4 label = texture2D(uLabel, vUv);
  col = mix(col, label.rgb, label.a);

  float edge = 1.0 - smoothstep(0.0, 0.006, abs(d + 0.003));
  col += uColor * edge * 0.8;
  float innerEdge = 1.0 - smoothstep(0.0, 0.012, abs(d + 0.018));
  col += mix(vec3(0.62, 0.95, 0.78), vec3(0.3, 0.5, 0.4), uLight) * innerEdge * 0.12;

  col *= mix(uDim, 1.0, uActive);

  gl_FragColor = vec4(col, a * uOpacity * mix(0.84, 0.92, uLight));
}
`;

export const TERRAIN_VERTEX = /* glsl */ `
uniform float uTime;
varying float vA;
varying float vH;

${SIMPLEX_NOISE}

void main(){
  vec3 p = position;
  float h = snoise(vec3(p.x * 0.28, p.y * 0.28 - uTime * 0.08, 0.0)) * 0.55
          + snoise(vec3(p.x * 0.7, p.y * 0.7, uTime * 0.1)) * 0.15;
  p.z += h;
  vH = h;
  vA = (1.0 - smoothstep(1.0, 4.5, p.y)) * smoothstep(-4.6, -3.2, p.y) * (1.0 - smoothstep(6.0, 9.0, abs(p.x)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const TERRAIN_FRAGMENT = /* glsl */ `
uniform vec3 uMint;
uniform float uOpacity;
uniform float uLight;

varying float vA;
varying float vH;

void main(){
  vec3 colour = mix(uMint * (0.55 + vH), uMint * 0.7, uLight);
  gl_FragColor = vec4(colour, vA * uOpacity * mix(0.6, 0.5, uLight));
}
`;
