/**
 * Procedural particle shapes for the blxnkl1 identity.
 *
 * Each generator is deterministic (seeded PRNG) and returns a flat XYZ
 * Float32Array of exactly `count` points, centred on the origin, sized to fit
 * the default camera (z = 20, fov 45 ≈ 16.5 world units tall).
 *
 * The same buffer set feeds both morph targets in the vertex shader, so shape
 * generation costs nothing per frame.
 *
 * Performance note: every formation is generated once per shape at mount, so
 * any static geometry (cube edges, network nodes, hex centres) is hoisted to
 * module scope instead of being rebuilt for every particle. Rebuilding those
 * constants inside the per-point generator used to allocate tens of thousands
 * of throwaway arrays on the main thread and delayed the first paint of the
 * field by seconds on slower devices.
 */

export type ParticleShape = "brackets" | "structure" | "grid" | "neural" | "energy" | "security";

/** Approximate half-extent of each formation in world units, used by the field
 * to frame a shape without clipping it at the viewport edge. */
export const SHAPE_HALF_WIDTH: Record<ParticleShape, number> = {
  brackets: 6.6,
  grid: 8.2,
  neural: 8.7,
  energy: 8.6,
  security: 7.6,
  structure: 7.8,
};

/** Half-height of each formation, used to keep tall shapes inside the viewport. */
export const SHAPE_HALF_HEIGHT: Record<ParticleShape, number> = {
  brackets: 5.4,
  grid: 4.75,
  neural: 5.6,
  energy: 8.5,
  security: 5.4,
  structure: 5.75,
};

type Rand = () => number;

/** Small, fast, deterministic PRNG so the same shape is generated every load. */
function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Roughly normal-distributed value (sum of uniforms), for node clusters. */
function gauss(rand: Rand): number {
  return (rand() + rand() + rand() + rand() - 2) / 2;
}

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Area-weighted sampling across a set of rectangles (strokes of a glyph). */
function sampleRects(rand: Rand, rects: Rect[]): { x: number; y: number } {
  const weights = rects.map((r) => Math.abs(r.x1 - r.x0) * Math.abs(r.y1 - r.y0));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let pick = rand() * total;
  for (let i = 0; i < rects.length; i += 1) {
    pick -= weights[i];
    if (pick <= 0) {
      const r = rects[i];
      return {
        x: r.x0 + rand() * (r.x1 - r.x0),
        y: r.y0 + rand() * (r.y1 - r.y0),
      };
    }
  }
  const fallback = rects[rects.length - 1];
  return { x: fallback.x0, y: fallback.y0 };
}

/**
 * Hero shape: a pair of square brackets "[ ]".
 *
 * Geometry matches the flat BrandMark glyph: vertical stems with two horizontal
 * arms, generous counter-space in the middle so the symbol stays recognisable
 * at any particle count. Roughly 18% depth jitter keeps it from looking printed.
 */
const BRACKET_STROKE = 0.5;
const BRACKET_HALF_WIDTH = 6.4;
const BRACKET_HALF_HEIGHT = 5.4;
const BRACKET_ARM = 2.0;
const BRACKET_LEFT_RECTS: Rect[] = [
  { x0: -BRACKET_HALF_WIDTH, x1: -BRACKET_HALF_WIDTH + BRACKET_STROKE, y0: -BRACKET_HALF_HEIGHT, y1: BRACKET_HALF_HEIGHT },
  {
    x0: -BRACKET_HALF_WIDTH + BRACKET_STROKE,
    x1: -BRACKET_HALF_WIDTH + BRACKET_STROKE + BRACKET_ARM,
    y0: BRACKET_HALF_HEIGHT - BRACKET_STROKE,
    y1: BRACKET_HALF_HEIGHT,
  },
  {
    x0: -BRACKET_HALF_WIDTH + BRACKET_STROKE,
    x1: -BRACKET_HALF_WIDTH + BRACKET_STROKE + BRACKET_ARM,
    y0: -BRACKET_HALF_HEIGHT,
    y1: -BRACKET_HALF_HEIGHT + BRACKET_STROKE,
  },
];
const BRACKET_RIGHT_RECTS: Rect[] = BRACKET_LEFT_RECTS.map((r) => ({ ...r, x0: -r.x1, x1: -r.x0 }));

function brackets(rand: Rand): [number, number, number] {
  const { x, y } = sampleRects(rand, rand() < 0.5 ? BRACKET_LEFT_RECTS : BRACKET_RIGHT_RECTS);
  return [x + gauss(rand) * 0.035, y + gauss(rand) * 0.035, gauss(rand) * 0.55];
}

/** About shape: a wireframe geometric structure (cube + inner octahedron). */
const STRUCTURE_SIZE = 4.6;
const STRUCTURE_EDGES: [number, number, number][][] = (() => {
  const size = STRUCTURE_SIZE;
  const vertices: [number, number, number][] = [];
  for (const x of [-size, size]) for (const y of [-size, size]) for (const z of [-size, size]) vertices.push([x, y, z]);

  const edges: [number, number, number][][] = [];
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      const a = vertices[i];
      const b = vertices[j];
      const shared = (a[0] === b[0] ? 1 : 0) + (a[1] === b[1] ? 1 : 0) + (a[2] === b[2] ? 1 : 0);
      if (shared === 2) edges.push([a, b]);
    }
  }

  // Inner octahedron edges give the structure a second read from any angle.
  const octa: [number, number, number][] = [
    [size * 1.25, 0, 0],
    [-size * 1.25, 0, 0],
    [0, size * 1.25, 0],
    [0, -size * 1.25, 0],
    [0, 0, size * 1.25],
    [0, 0, -size * 1.25],
  ];
  for (let i = 0; i < octa.length; i += 1) {
    for (let j = i + 1; j < octa.length; j += 1) {
      const a = octa[i];
      const b = octa[j];
      const opposite = a[0] === -b[0] && a[1] === -b[1] && a[2] === -b[2];
      if (!opposite) edges.push([a, b]);
    }
  }
  return edges;
})();

function structure(rand: Rand): [number, number, number] {
  const [a, b] = STRUCTURE_EDGES[Math.floor(rand() * STRUCTURE_EDGES.length)];
  const t = rand();
  const tilt = 0.35;
  const x = a[0] + (b[0] - a[0]) * t + gauss(rand) * 0.05;
  const y0 = a[1] + (b[1] - a[1]) * t + gauss(rand) * 0.05;
  const z0 = a[2] + (b[2] - a[2]) * t + gauss(rand) * 0.05;

  // Gentle isometric tilt so the wireframe does not sit flat against the camera.
  return [x * Math.cos(tilt) - z0 * Math.sin(tilt), y0, x * Math.sin(tilt) + z0 * Math.cos(tilt)];
}

/** Apps shape: a structured digital grid with depth. */
const GRID_COLS = 24;
const GRID_ROWS = 14;
const GRID_WIDTH = 16;
const GRID_HEIGHT = 9.5;

function grid(rand: Rand): [number, number, number] {
  const y = rand() < 0.62;
  if (y) {
    const col = Math.floor(rand() * GRID_COLS);
    const row = Math.floor(rand() * GRID_ROWS);
    const x = -GRID_WIDTH / 2 + (col / (GRID_COLS - 1)) * GRID_WIDTH;
    const yy = -GRID_HEIGHT / 2 + (row / (GRID_ROWS - 1)) * GRID_HEIGHT;
    return [
      x + gauss(rand) * 0.04,
      yy + gauss(rand) * 0.04,
      (col % 4 === 0 || row % 4 === 0 ? -0.6 : 0) + gauss(rand) * 0.12,
    ];
  }
  const edge = rand();
  if (edge < 0.5) {
    const yFixed = -GRID_HEIGHT / 2 + Math.floor(rand() * GRID_ROWS) * (GRID_HEIGHT / (GRID_ROWS - 1));
    return [-GRID_WIDTH / 2 + rand() * GRID_WIDTH, yFixed + gauss(rand) * 0.02, gauss(rand) * 0.15];
  }
  const xFixed = -GRID_WIDTH / 2 + Math.floor(rand() * GRID_COLS) * (GRID_WIDTH / (GRID_COLS - 1));
  return [xFixed + gauss(rand) * 0.02, -GRID_HEIGHT / 2 + rand() * GRID_HEIGHT, gauss(rand) * 0.15];
}

/** Labs shape: a layered neural network (nodes + weighted edges). */
const NEURAL_LAYERS = 5;
const NEURAL_PER_LAYER = 7;
const NEURAL_WIDTH = 17;
const NEURAL_NODES: [number, number, number][][] = (() => {
  const spread = 5.4;
  const layerX = (i: number) => -NEURAL_WIDTH / 2 + (i / (NEURAL_LAYERS - 1)) * NEURAL_WIDTH;
  const layers: [number, number, number][][] = [];
  for (let layer = 0; layer < NEURAL_LAYERS; layer += 1) {
    const row: [number, number, number][] = [];
    for (let index = 0; index < NEURAL_PER_LAYER; index += 1) {
      const y = -spread + (index / (NEURAL_PER_LAYER - 1)) * spread * 2;
      row.push([layerX(layer), y, Math.sin(layer * 0.9 + index * 0.7) * 2.2]);
    }
    layers.push(row);
  }
  return layers;
})();

function neural(rand: Rand): [number, number, number] {
  if (rand() < 0.68) {
    const layer = Math.floor(rand() * NEURAL_LAYERS);
    const index = Math.floor(rand() * NEURAL_PER_LAYER);
    const [x, y, z] = NEURAL_NODES[layer][index];
    return [x + gauss(rand) * 0.22, y + gauss(rand) * 0.22, z + gauss(rand) * 0.22];
  }

  const layer = Math.floor(rand() * (NEURAL_LAYERS - 1));
  const a = NEURAL_NODES[layer][Math.floor(rand() * NEURAL_PER_LAYER)];
  const b = NEURAL_NODES[layer + 1][Math.floor(rand() * NEURAL_PER_LAYER)];
  const t = rand();
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Games shape: an energetic trefoil knot with orbital sparkle. */
function energy(rand: Rand): [number, number, number] {
  if (rand() < 0.16) {
    const r = Math.pow(rand(), 0.6) * 8.5;
    const theta = rand() * Math.PI * 2;
    return [r * Math.cos(theta), gauss(rand) * 1.2, r * Math.sin(theta)];
  }
  const t = rand() * Math.PI * 2;
  const scale = 2.05;
  const ring = 2 + Math.cos(3 * t);
  const x = ring * Math.cos(2 * t) * scale;
  const y = ring * Math.sin(2 * t) * scale;
  const z = Math.sin(3 * t) * scale * 1.5;
  const jitter = 0.16;
  return [x + gauss(rand) * jitter, y + gauss(rand) * jitter, z + gauss(rand) * jitter];
}

/** Sec shape: a hexagonal security lattice. */
const SEC_RADIUS = 1.05;
const SEC_HEX_HEIGHT = Math.sqrt(3) * SEC_RADIUS;
const SEC_COLS = 9;
const SEC_ROWS = 6;
const SEC_CENTRES: [number, number][] = (() => {
  const centres: [number, number][] = [];
  for (let row = 0; row < SEC_ROWS; row += 1) {
    for (let col = 0; col < SEC_COLS; col += 1) {
      const cx = (col - (SEC_COLS - 1) / 2) * SEC_RADIUS * 1.5;
      const cy = (row - (SEC_ROWS - 1) / 2) * SEC_HEX_HEIGHT + (col % 2 ? SEC_HEX_HEIGHT / 2 : 0);
      centres.push([cx, cy]);
    }
  }
  return centres;
})();

function security(rand: Rand): [number, number, number] {
  const col = Math.floor(rand() * SEC_COLS);
  const row = Math.floor(rand() * SEC_ROWS);
  const [cx, cy] = SEC_CENTRES[row * SEC_COLS + col];
  if (rand() < 0.3) {
    return [cx + gauss(rand) * 0.05, cy + gauss(rand) * 0.05, gauss(rand) * 0.3];
  }

  const edge = Math.floor(rand() * 6);
  const angleA = (Math.PI / 3) * edge;
  const angleB = (Math.PI / 3) * (edge + 1);
  const t = rand();
  const x = cx + SEC_RADIUS * (Math.cos(angleA) + (Math.cos(angleB) - Math.cos(angleA)) * t);
  const y = cy + SEC_RADIUS * (Math.sin(angleA) + (Math.sin(angleB) - Math.sin(angleA)) * t);
  return [x + gauss(rand) * 0.03, y + gauss(rand) * 0.03, gauss(rand) * 0.3];
}

const generators: Record<ParticleShape, (rand: Rand) => [number, number, number]> = {
  brackets,
  structure,
  grid,
  neural,
  energy,
  security,
};

/** Build the position buffer for one shape. */
export function createShapeBuffer(shape: ParticleShape, count: number, seed = 20261127): Float32Array {
  const rand = mulberry32(seed);
  const generate = generators[shape];
  const buffer = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const [x, y, z] = generate(rand);
    const i3 = i * 3;
    buffer[i3] = x;
    buffer[i3 + 1] = y;
    buffer[i3 + 2] = z;
  }
  return buffer;
}

/** Per-particle random values used for gentle idle drift in the shader. */
export function createSeedBuffer(count: number, seed = 7): Float32Array {
  const rand = mulberry32(seed);
  const buffer = new Float32Array(count);
  for (let i = 0; i < count; i += 1) buffer[i] = rand();
  return buffer;
}
