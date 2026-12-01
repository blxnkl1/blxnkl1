import {
  TRAIL_CAPACITY,
  TRAIL_LIFE,
  TRAIL_MAX_STEP_POINTS,
  TRAIL_STEP,
} from "./organismConfig";

/** Minimal shape of a `THREE.Vector4` slot, kept framework-free for tests. */
export interface TrailSlot {
  set(x: number, y: number, z: number, w: number): unknown;
}

/**
 * Screen-space touch record for the organism's surface deformation.
 *
 * Mirrors the reference's trail (birth + strength per point, interpolated along
 * fast strokes) but stores its entries in a ring buffer and compacts the active
 * ones before upload, so the vertex shader exits its loop as soon as the last
 * live touch has been read.
 */
export class OrganismTrail {
  private readonly x = new Float32Array(TRAIL_CAPACITY);
  private readonly y = new Float32Array(TRAIL_CAPACITY);
  private readonly birth = new Float32Array(TRAIL_CAPACITY);
  private readonly strength = new Float32Array(TRAIL_CAPACITY);
  private head = 0;
  private lastX = 0;
  private lastY = 0;
  private hasLast = false;

  private add(x: number, y: number, strength: number, now: number) {
    const index = this.head;
    this.x[index] = x;
    this.y[index] = y;
    this.birth[index] = now;
    this.strength[index] = strength;
    this.head = (index + 1) % TRAIL_CAPACITY;
  }

  /**
   * Add a touch and interpolate the path since the previous probe so a fast
   * swipe still leaves a continuous disturbance instead of isolated dots.
   */
  probe(x: number, y: number, strength: number, now: number) {
    if (this.hasLast) {
      const dx = x - this.lastX;
      const dy = y - this.lastY;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.015) return; // holding still: let the surface knit back
      const steps = Math.min(Math.floor(distance / TRAIL_STEP), TRAIL_MAX_STEP_POINTS);
      for (let i = 1; i <= steps; i += 1) {
        const t = i / (steps + 1);
        this.add(this.lastX + dx * t, this.lastY + dy * t, strength, now);
      }
    }
    this.add(x, y, strength, now);
    this.lastX = x;
    this.lastY = y;
    this.hasLast = true;
  }

  /** Pointer left, lifted, or moved off the body: stop interpolating. */
  breakStroke() {
    this.hasLast = false;
  }

  clear() {
    this.strength.fill(0);
    this.hasLast = false;
  }

  /**
   * Copy live touches into the uniform slots (newest state, compacted) and
   * return how many the shader should read.
   */
  writeTo(slots: TrailSlot[], now: number): number {
    let count = 0;
    for (let i = 0; i < TRAIL_CAPACITY; i += 1) {
      if (this.strength[i] <= 0) continue;
      const age = now - this.birth[i];
      if (age >= TRAIL_LIFE || age < 0) {
        this.strength[i] = 0;
        continue;
      }
      if (count >= slots.length) break;
      slots[count].set(this.x[i], this.y[i], age, this.strength[i]);
      count += 1;
    }
    return count;
  }
}
