// Self-check for boundary-triggered READY detection (no test runner in repo).
// Run: node_modules/.bin/sucrase-node scripts/check-transition-state.mjs
import assert from "node:assert";
import { resolveGate, EDGE_EPS, ARRIVE_EPS } from "../src/components/narrative/transition/boundary.ts";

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

console.log("ok — boundary READY invariants hold");
