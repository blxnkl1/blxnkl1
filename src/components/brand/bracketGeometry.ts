import * as THREE from "three";

/**
 * Single source of truth for the blxnkl1 bracket mark.
 *
 * The loading screen and the navigation draw the mark with the SVG paths below;
 * the Section 08 finale builds its 3D brackets from the *same* measured outline,
 * so the two can never drift apart. Change these numbers only with owner
 * sign-off — every surface of the brand reads from this module.
 */
export const BRACKET_MARK = {
  viewBox: { width: 64, height: 56 },
  /** Stroke width of the stroked SVG mark. */
  stroke: 6,
  left: { stemX: 7.5, armX: 21, y0: 3.5, y1: 52.5 },
  right: { stemX: 56.5, armX: 43, y0: 3.5, y1: 52.5 },
} as const;

export const BRACKET_PATHS = {
  left: "M21 3.5H7.5V52.5H21",
  right: "M43 3.5H56.5V52.5H43",
} as const;

/**
 * The filled outline of one stroked bracket, in view-box units, centred on the
 * mark. Derived directly from `BRACKET_MARK` (stem centre ± half stroke, arms
 * with a butt cap at `armX`). The two outlines keep the generous central gap.
 */
function bracketOutline(side: "left" | "right"): [number, number][] {
  const half = BRACKET_MARK.stroke / 2;
  const { width, height } = BRACKET_MARK.viewBox;
  const cx = width / 2;
  const cy = height / 2;
  const spec = BRACKET_MARK[side];

  const outerStem = side === "left" ? spec.stemX - half : spec.stemX + half;
  const innerStem = side === "left" ? spec.stemX + half : spec.stemX - half;
  const armEnd = spec.armX;
  const topOuter = spec.y0 - half;
  const topInner = spec.y0 + half;
  const bottomInner = spec.y1 - half;
  const bottomOuter = spec.y1 + half;

  const points: [number, number][] =
    side === "left"
      ? [
          [outerStem, topOuter],
          [armEnd, topOuter],
          [armEnd, topInner],
          [innerStem, topInner],
          [innerStem, bottomInner],
          [armEnd, bottomInner],
          [armEnd, bottomOuter],
          [outerStem, bottomOuter],
        ]
      : [
          [outerStem, topOuter],
          [armEnd, topOuter],
          [armEnd, topInner],
          [innerStem, topInner],
          [innerStem, bottomInner],
          [armEnd, bottomInner],
          [armEnd, bottomOuter],
          [outerStem, bottomOuter],
        ];

  return points.map(([x, y]) => [x - cx, -(y - cy)]);
}

function shapeFromPoints(points: [number, number][], scale: number): THREE.Shape {
  const shape = new THREE.Shape();
  points.forEach(([x, y], index) => {
    if (index === 0) shape.moveTo(x * scale, y * scale);
    else shape.lineTo(x * scale, y * scale);
  });
  shape.closePath();
  return shape;
}

export interface BracketMarkGeometries {
  left: THREE.ExtrudeGeometry;
  right: THREE.ExtrudeGeometry;
  /** Edge geometry for the restrained luminous outline. */
  leftEdges: THREE.EdgesGeometry;
  rightEdges: THREE.EdgesGeometry;
}

const cache = new Map<number, BracketMarkGeometries>();

/**
 * Extruded 3D brackets matching the SVG mark exactly (same proportions, same
 * spacing, facing each other). Cached by scale: the finale never rebuilds GPU
 * geometry across mounts.
 */
export function getBracketMarkGeometries(scale = 0.062): BracketMarkGeometries {
  const cached = cache.get(scale);
  if (cached) return cached;

  const depth = 0.34;
  const options: THREE.ExtrudeGeometryOptions = {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.028,
    bevelSegments: 2,
    steps: 1,
    curveSegments: 1,
  };

  const left = new THREE.ExtrudeGeometry(shapeFromPoints(bracketOutline("left"), scale), options);
  const right = new THREE.ExtrudeGeometry(shapeFromPoints(bracketOutline("right"), scale), options);
  // Centre the extrusion on z = 0 so the mark sits in the camera plane.
  left.translate(0, 0, -depth / 2);
  right.translate(0, 0, -depth / 2);

  const geometries: BracketMarkGeometries = {
    left,
    right,
    leftEdges: new THREE.EdgesGeometry(left, 24),
    rightEdges: new THREE.EdgesGeometry(right, 24),
  };
  cache.set(scale, geometries);
  return geometries;
}

export function disposeBracketMarkGeometries(): void {
  cache.forEach((entry) => {
    entry.left.dispose();
    entry.right.dispose();
    entry.leftEdges.dispose();
    entry.rightEdges.dispose();
  });
  cache.clear();
}
