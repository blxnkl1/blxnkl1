// Self-check for the section-boundary model (no test runner in repo).
// Run: node_modules/.bin/sucrase-node scripts/check-transition-state.mjs
import assert from "node:assert";
import {
  resolveGate,
  resolveBoundaryReadiness,
  readinessSurvives,
  boundaryAnchor,
  boundaryFromSections,
  surfaceRevealLead,
  EDGE_EPS,
  ARRIVE_EPS,
  TRANSITION_CONVERGE_END,
} from "../src/components/narrative/transition/boundary.ts";
import { sectionProgress } from "../src/components/narrative/sectionGeometry.ts";

// ---- desktop interval gate (unchanged behaviour) ---------------------------
const boundary = {
  id: "x", from: "a", to: "b",
  fromTop: 0, fromHeight: 1000, fromStageHeight: 500, fromPinned: true, fromTravel: 500,
  toTop: 1000, toHeight: 500, toStageHeight: 500, toPinned: false, toTravel: 0,
  handoff: 500, entry: 1000, returnTo: 420, toContentTop: null, valid: true,
};
const list = [boundary];

// NORMAL below boundary
assert.equal(resolveGate(list, 499 - EDGE_EPS, 0), null, "not ready before boundary");
// READY at actual boundary (handoff), no arbitrary scroll-delta margin
assert.equal(resolveGate(list, 500, 0)?.canGoDown, true, "ready at handoff");
assert.equal(resolveGate(list, 500 - EDGE_EPS, 0)?.canGoDown, true, "ready within edge eps");
assert.equal(resolveGate(list, 500 - EDGE_EPS - 1, 0), null, "not ready just before eps");
// direction reversal: past handoff inside empty band allows upward too, still downward
assert.equal(resolveGate(list, 520, 0)?.canGoUp, true, "upward available past handoff");
assert.equal(resolveGate(list, 500, 0)?.canGoUp, false, "no upward exactly at handoff");
// closes at target entry (no skipped sections / no empty region requirement)
assert.equal(resolveGate(list, 1000 - ARRIVE_EPS, 0), null, "closes at entry");
// no margin requirement
assert.equal(resolveGate(list, 500, 0)?.canGoDown, true, "margin not required");
assert.equal(resolveGate(list, 500 - 48, 0), null, "no 48px early-open threshold");

// ---- mobile point model: the seam itself is the boundary -------------------
const max = 5000;
assert.equal(boundaryAnchor(boundary, 1), 500, "down anchor is the handoff seam");
assert.equal(boundaryAnchor(boundary, -1), 1000, "up anchor is the entry seam");

// Not reached: no crossing, not resting.
assert.equal(resolveBoundaryReadiness(list, 300, 400, max), null, "no readiness mid-section");

// Crossing the seam arms downward readiness, anchored on the seam.
const down = resolveBoundaryReadiness(list, 480, 510, max);
assert.equal(down?.direction, 1, "crossing the seam arms downward");
assert.equal(down?.anchor, 500, "readiness anchor is the exact seam");
assert.equal(down?.destination, 1000, "destination is the target content entry");

// A fast fling that jumps several screens past the seam in one scroll tick
// still arms the same boundary (position matching alone would miss it).
const fling = resolveBoundaryReadiness(list, 200, 2400, max);
assert.equal(fling?.direction, 1, "fling across the seam is detected");
assert.equal(fling?.anchor, 500, "fling still resolves the exact seam");

// Resting exactly on the seam (reload / resize / completion) is READY.
assert.equal(resolveBoundaryReadiness(list, 500, 500, max)?.direction, 1, "resting on seam is ready");
assert.equal(resolveBoundaryReadiness(list, 1000, 1000, max)?.direction, -1, "resting on entry is upward-ready");

// Arriving at the entry from BELOW does NOT re-arm the downward transition:
// exactly one transition per section entry.
assert.equal(
  resolveBoundaryReadiness(list, 1000, 1200, max),
  null,
  "scrolling on into the section never re-arms the seam it just crossed",
);
// Travelling back up across the entry seam arms the way back only.
const up = resolveBoundaryReadiness(list, 1020, 995, max);
assert.equal(up?.direction, -1, "crossing the entry seam arms upward");
assert.equal(up?.anchor, 1000, "upward readiness anchors on the same seam");
assert.equal(up?.destination, 420, "upward destination is the source content anchor");

// No crossing can be invented by a layout-driven re-measure.
assert.equal(
  resolveBoundaryReadiness(list, 480, 2400, max, { allowCrossing: false }),
  null,
  "layout changes never fabricate a crossing",
);

// A programmatic teleport (menu jump / back-to-top) passes seams but lands
// many screens away: it must not arm them, or the hold would pull the page
// back to a boundary the user never reached.
assert.equal(
  resolveBoundaryReadiness(list, 8000, 0, max, { maxCrossDistancePx: 800 }),
  null,
  "teleport to the top does not arm the seam it jumped over",
);
assert.equal(
  resolveBoundaryReadiness(list, 480, 520, max, { maxCrossDistancePx: 800 })?.direction,
  1,
  "a real scroll tick still arms the seam",
);

// Readiness survives travel in its own direction (the hold corrects it) and is
// dropped once the viewport moves decisively the other way.
assert.equal(readinessSurvives(down, 900), true, "pending-direction travel keeps readiness");
assert.equal(readinessSurvives(down, 500 - EDGE_EPS - 1), false, "reversing clears readiness");
assert.equal(readinessSurvives(down, 400), false, "moving back clears readiness");

// ---- progress and boundaries share one model ------------------------------
const pinned = {
  id: "p", top: 0, targetTop: 0, height: 3000, stageHeight: 800, pinned: true,
  travel: 2200, exit: 2200,
};
assert.equal(sectionProgress(pinned, 0, 800), 0, "progress starts at the section top");
assert.equal(sectionProgress(pinned, pinned.exit, 800), 1, "progress is 1 exactly at the handoff seam");
assert.equal(
  sectionProgress(pinned, pinned.exit / 2, 800),
  0.5,
  "pinned progress is measured against the pinned travel, not innerHeight",
);
// A collapsing browser toolbar (innerHeight != stage height) must not move the
// progress completion point off the seam.
assert.equal(sectionProgress(pinned, pinned.exit, 1000), 1, "viewport height cannot skew pinned progress");

// ---- surface-anchored handoff (Section 04 → 05 Research) -------------------
// A plain 04 → 05 boundary opens the gate exactly where the Research glass
// edge crosses the viewport bottom, so the edge appears in the transition's
// first frame. The surface-anchored boundary must open one measured lead
// earlier, while the edge is still below the fold, and reveal it only when
// convergence completes.
const projects = {
  id: "projects", top: 8000, targetTop: 8000, height: 5200, stageHeight: 1000,
  surfaceTop: 8000, pinned: true, travel: 4200, exit: 12200,
};
const research = {
  id: "research", top: 13200, targetTop: 13200, height: 800, stageHeight: 0,
  surfaceTop: 13200, pinned: false, travel: 0, exit: 12400,
};
const plain = boundaryFromSections({ id: "projects-research", from: "projects", to: "research" }, projects, research, 1000);
const surfaced = boundaryFromSections(
  { id: "projects-research", from: "projects", to: "research", revealAtSurface: true },
  projects,
  research,
  1000,
);
assert.equal(plain?.handoff, 12200, "plain boundary opens at the source handoff");
assert.equal(surfaced?.surfaceReveal, 12200, "surface reveal anchor is measured, not inferred");
assert.equal(surfaced?.handoff, 12200 - surfaceRevealLead(1000), "surface handoff is one converge-timed lead earlier");
assert.equal(surfaced?.entry, research.targetTop, "downward arrival is still the Research entry anchor");
// The glass edge is still entirely below the viewport when the gate opens.
assert.ok(surfaced.handoff + 1000 < research.surfaceTop, "surface edge is hidden when the transition starts");
// It appears exactly at the end of convergence, i.e. as the flow begins.
assert.ok(
  Math.abs((surfaced.surfaceReveal - surfaced.handoff) / (surfaced.entry - surfaced.handoff) - TRANSITION_CONVERGE_END) < 1e-9,
  "surface is revealed exactly at the convergence/flow boundary",
);
// Reverse travel keeps a content-visible destination inside the source.
assert.ok(surfaced.returnTo <= surfaced.handoff, "reverse destination stays on the source side of the seam");
assert.ok(surfaced.returnTo < surfaced.toTop, "reverse destination is inside the departing section");
// Gate semantics follow the same measured handoff on both directions.
assert.equal(resolveGate([surfaced], surfaced.handoff, 0)?.canGoDown, true, "surface boundary gates at its own handoff");
assert.equal(resolveGate([surfaced], surfaced.handoff - EDGE_EPS - 1, 0), null, "gate stays closed before it");

console.log("ok — boundary readiness + progress invariants hold");
