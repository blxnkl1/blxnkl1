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
 * Hero sphere vertex shader.
 *
 * Displacement is intentionally tiny: the silhouette must stay spherical from
 * every angle. The noise only roughens the surface so facets catch light.
 */
export const SPHERE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform float uSpeed;
uniform float uIntro;
uniform float uPixelRatio;

varying vec3 vView;
varying float vDisp;
varying float vDepth;

${SIMPLEX_NOISE}

void main(){
  vec3 dir = normalize(position);

  float n1 = snoise(dir * uFreq + vec3(0.0, 0.0, uTime * uSpeed));
  float n2 = snoise(dir * (uFreq * 2.35) - vec3(uTime * uSpeed * 0.7)) * 0.25;
  float n3 = snoise(dir * (uFreq * 4.8) + vec3(uTime * uSpeed * 0.22, 1.7, -0.8)) * 0.12;

  // Controlled displacement: ~0.02 world units at rest. Never enough to break
  // the spherical read, only enough to give the surface life.
  float d = n1 * uAmp + n2 * uAmp * 0.6 + n3 * uAmp * 0.3;
  vDisp = d;

  vec3 pos = position * (1.0 + d) * uIntro;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = mv.xyz;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

export const SPHERE_FRAGMENT = /* glsl */ `
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uMint;
uniform vec3 uSoft;
uniform float uOpacity;
uniform float uLight;

varying vec3 vView;
varying float vDisp;

void main(){
  vec3 fn = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 V = normalize(-vView);
  float fres = pow(1.0 - abs(dot(fn, V)), 2.2);
  float lit = dot(fn, normalize(vec3(0.4, 0.8, 0.6))) * 0.5 + 0.5;
  float rim = smoothstep(0.72, 1.0, fres);

  vec3 col = mix(uColA, uColB, lit * lit);
  col += uMint * fres * (0.55 + 0.35 * uLight);
  col += uSoft * smoothstep(0.7, 1.0, lit) * 0.32;
  col += uMint * rim * 0.22;
  col += vec3(0.02, 0.09, 0.05) * clamp(vDisp * 22.0, -0.4, 0.4);

  gl_FragColor = vec4(col, uOpacity);
}
`;

export const SPHERE_WIRE_FRAGMENT = /* glsl */ `
uniform vec3 uMint;
uniform float uOpacity;
uniform float uLight;

varying vec3 vView;
varying float vDisp;

void main(){
  float a = 0.10 + 0.34 * smoothstep(-0.02, 0.03, vDisp);
  gl_FragColor = vec4(mix(uMint, uMint * 0.55, uLight), a * uOpacity);
}
`;

export const SPHERE_NODE_FRAGMENT = /* glsl */ `
uniform vec3 uSoft;
uniform float uOpacity;
uniform float uLight;

varying float vDisp;

void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = 1.0 - smoothstep(0.06, 0.5, d);
  float pulse = 0.55 + 0.45 * sin(vDisp * 42.0);
  gl_FragColor = vec4(mix(uSoft, uSoft * 0.6, uLight), a * (0.22 + 0.68 * pulse) * uOpacity);
}
`;

/** Same vertex shader as the solid sphere, plus a screen-space point size. */
export const SPHERE_NODE_VERTEX = SPHERE_VERTEX.replace(
  "gl_Position = projectionMatrix * mv;",
  `gl_PointSize = (1.15 + 0.85 * abs(vDisp)) * uPixelRatio * (18.0 / max(vDepth, 2.0));
  gl_Position = projectionMatrix * mv;`,
);

export const GALAXY_VERTEX = /* glsl */ `
attribute float aSize;
attribute float aPhase;

uniform float uTime;
uniform float uPixelRatio;
uniform float uDrift;

varying float vTwinkle;

void main(){
  vec3 p = position;
  float phase = aPhase * 6.28318;
  p.x += sin(uTime * 0.10 + phase) * uDrift;
  p.y += cos(uTime * 0.08 + phase * 1.7) * uDrift;
  p.z += sin(uTime * 0.06 + phase * 2.3) * uDrift * 0.5;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vTwinkle = 0.5 + 0.5 * sin(uTime * (0.35 + aSize * 0.45) + phase);
  gl_PointSize = aSize * uPixelRatio * (30.0 / max(-mv.z, 2.0));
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
