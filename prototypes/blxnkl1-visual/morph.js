/* ---------------------------------------------------------------------------
   2D-canvas particle shape morphing.

   Isolated prototype: deliberately NO WebGL / three.js dependency. Production
   already ships a GPU version (`src/components/visual/ParticleField.tsx`); this
   proves the same *concept* (persistent primary visual whose shape morphs
   between scenes, coordinated with scroll, reversible, reduced-motion safe)
   with a tiny Canvas2D renderer so the prototype has zero dependencies.

   Model: `pos` is a continuous scene coordinate = sceneIndex + localProgress.
   We render particles at lerp(shape[floor(pos)], shape[floor(pos)+1], frac).
--------------------------------------------------------------------------- */

const TAU = Math.PI * 2;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand) {
  return (rand() + rand() + rand() + rand() - 2) / 2;
}

/** Generate `n` points in normalised space (~[-1.1, 1.1]) for a named shape. */
function generate(shape, n, rand) {
  const pts = new Float32Array(n * 2);
  const put = (i, x, y) => { pts[i * 2] = x; pts[i * 2 + 1] = y; };

  for (let i = 0; i < n; i += 1) {
    switch (shape) {
      case "brackets": {
        // brand `[ ]`: stems + arms; ~50/50 left/right
        const left = rand() < 0.5;
        const arm = 0.28;
        const stem = 0.045;
        const side = left ? -1 : 1;
        const r = rand();
        let x; let y;
        if (r < 0.7) { x = side * (1 - stem / 2); y = (rand() * 2 - 1); }
        else { x = side * (1 - stem - arm / 2) + side * (rand() * arm); y = rand() < 0.5 ? 1 - stem / 2 : -1 + stem / 2; }
        // normalise bracket width
        put(i, x * 0.55 + gauss(rand) * 0.01, y * 0.92 + gauss(rand) * 0.01);
        break;
      }
      case "grid": {
        const cols = 26; const rows = 16;
        const col = Math.floor(rand() * cols); const row = Math.floor(rand() * rows);
        const onGrid = rand() < 0.7;
        const gx = -1 + (col / (cols - 1)) * 2; const gy = -0.78 + (row / (rows - 1)) * 1.56;
        if (onGrid) put(i, gx + gauss(rand) * 0.008, gy + gauss(rand) * 0.008);
        else if (rand() < 0.5) put(i, -1 + rand() * 2, (-0.78 + Math.floor(rand() * rows) * (1.56 / (rows - 1))));
        else put(i, (-1 + Math.floor(rand() * cols) * (2 / (cols - 1))), -0.78 + rand() * 1.56);
        break;
      }
      case "neural": {
        const layers = 5; const per = 7;
        const layer = Math.floor(rand() * layers); const idx = Math.floor(rand() * per);
        const lx = -0.95 + (layer / (layers - 1)) * 1.9;
        const ly = -0.85 + (idx / (per - 1)) * 1.7;
        const lz = Math.sin(layer * 0.9 + idx * 0.7) * 0.18; // flattened depth -> slight y offset
        if (rand() < 0.66) put(i, lx + gauss(rand) * 0.03, ly + lz + gauss(rand) * 0.03);
        else {
          const l2 = Math.min(layers - 1, layer + 1); const idx2 = Math.floor(rand() * per);
          const t = rand();
          put(i, lx + (-0.95 + (l2 / (layers - 1)) * 1.9 - lx) * t, ly + lz + ((-0.85 + (idx2 / (per - 1)) * 1.7) - ly) * t);
        }
        break;
      }
      case "knot": {
        // trefoil-knot silhouette, flattened; energetic sparkle
        if (rand() < 0.14) { const r = Math.pow(rand(), 0.6); const a = rand() * TAU; put(i, r * Math.cos(a), r * Math.sin(a) * 0.6); break; }
        const t = rand() * TAU; const scale = 0.34;
        const ring = 2 + Math.cos(3 * t);
        put(i, ring * Math.cos(2 * t) * scale * 0.5 + gauss(rand) * 0.02, ring * Math.sin(2 * t) * scale * 0.5 + gauss(rand) * 0.02);
        break;
      }
      case "lattice": {
        // hexagonal security lattice, flattened
        const R = 0.16; const cols = 9; const rows = 6; const H = Math.sqrt(3) * R;
        const col = Math.floor(rand() * cols); const row = Math.floor(rand() * rows);
        const cx = (col - (cols - 1) / 2) * R * 1.5; const cy = (row - (rows - 1) / 2) * H + (col % 2 ? H / 2 : 0);
        const edge = Math.floor(rand() * 6); const a1 = (Math.PI / 3) * edge; const a2 = (Math.PI / 3) * (edge + 1); const t = rand();
        const hx = cx + R * (Math.cos(a1) + (Math.cos(a2) - Math.cos(a1)) * t); const hy = cy + R * (Math.sin(a1) + (Math.sin(a2) - Math.sin(a1)) * t);
        const norm = 1.05; put(i, (rand() < 0.3 ? cx : hx) / norm + gauss(rand) * 0.01, (rand() < 0.3 ? cy : hy) / norm + gauss(rand) * 0.01);
        break;
      }
      case "stack": {
        // three layered rectangles = spatial project panels
        const layer = Math.floor(rand() * 3); const off = layer * 0.16;
        const edge = rand(); const w = 0.9 - layer * 0.12; const h = 0.62 - layer * 0.08;
        const ox = -0.25 + off; const oy = 0.18 - off;
        if (edge < 0.25) put(i, ox - w / 2 + rand() * w, oy - h / 2);
        else if (edge < 0.5) put(i, ox - w / 2 + rand() * w, oy + h / 2);
        else if (edge < 0.75) put(i, ox - w / 2, oy - h / 2 + rand() * h);
        else put(i, ox + w / 2, oy - h / 2 + rand() * h);
        break;
      }
      case "toolbox": {
        // brackets framing a small inner grid
        if (rand() < 0.45) { put(i, (rand() < 0.5 ? -1 : 1) * (0.95 - rand() * 0.06), rand() * 2 - 1); }
        else { const col = Math.floor(rand() * 4); const row = Math.floor(rand() * 3); put(i, -0.45 + (col / 3) * 0.9 + gauss(rand) * 0.01, -0.4 + (row / 2) * 0.8 + gauss(rand) * 0.01); }
        break;
      }
      case "blank":
      default: {
        // open frame / blank square returning to brand
        if (rand() < 0.5) put(i, rand() < 0.5 ? -1 : 1, rand() * 2 - 1);
        else put(i, rand() * 2 - 1, rand() < 0.5 ? -1 : 1);
        break;
      }
    }
  }
  return pts;
}

function resolveColor(input, fallback = "#42e69a") {
  const probe = resolveColor._probe || (resolveColor._probe = document.createElement("span"));
  probe.style.color = ""; probe.style.color = input || fallback;
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe).color;
  probe.remove();
  const m = cs.match(/rgba?\(([^)]+)\)/);
  if (!m) return { r: 66, g: 230, b: 154 };
  const parts = m[1].split(",").map((s) => parseFloat(s.trim()));
  return { r: parts[0] || 0, g: parts[1] || 0, b: parts[2] || 0 };
}

function lerp(a, b, t) { return a + (b - a) * t; }
function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

export function createMorph(canvas, opts = {}) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const count = opts.count ?? (window.innerWidth < 640 ? 420 : 900);
  const ctx = canvas.getContext("2d");
  const rand = mulberry32(20261127);
  const seeds = Array.from({ length: count }, () => rand());

  let shapes = [];
  let cssColorA = opts.colorA || "var(--primary)";
  let cssColorB = opts.colorB || cssColorA;
  let pos = 0;             // sceneIndex + localProgress
  let sceneCount = 1;
  let colorA = resolveColor(cssColorA);
  let colorB = resolveColor(cssColorB, cssColorA);
  let time = 0;
  let raf = 0;
  let dirty = true;
  let running = !reduced;
  let dpr = 1;

  function rebuild(names) {
    shapes = names.map((name) => generate(name, count, mulberry32(20261127)));
    sceneCount = shapes.length;
    dirty = true;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }

  function draw() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    if (!shapes.length) return;

    const clamped = Math.max(0, Math.min(sceneCount - 1, pos));
    const from = Math.floor(clamped);
    const to = Math.min(from + 1, sceneCount - 1);
    const raw = clamped - from;
    const t = reduced ? (raw > 0.5 ? 1 : 0) : easeInOut(raw);
    const A = shapes[from]; const B = shapes[to];

    // visual center biased slightly right of reading column; smaller on narrow
    const narrow = w < 900;
    const cx = narrow ? w * 0.5 : w * 0.62;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * (narrow ? 0.34 : 0.26);
    const size = narrow ? 1.4 : 1.8;

    // color blend between current scene accent and next
    const cr = lerp(colorA.r, colorB.r, t); const cg = lerp(colorA.g, colorB.g, t); const cb = lerp(colorA.b, colorB.b, t);
    const baseAlpha = narrow ? 0.5 : 0.85;
    const light = document.documentElement.getAttribute("data-theme") === "light";

    // additive glow on dark; normal blending on light (matches production)
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    const alphaScale = light ? 0.55 : 1;
    for (let i = 0; i < count; i += 1) {
      const ax = A[i * 2]; const ay = A[i * 2 + 1];
      const bx = B[i * 2]; const by = B[i * 2 + 1];
      let x = lerp(ax, bx, t); let y = lerp(ay, by, t);
      if (!reduced) {
        const phase = seeds[i] * TAU;
        x += Math.sin(time * 0.42 + phase) * 0.012;
        y += Math.cos(time * 0.37 + phase * 1.7) * 0.012;
      }
      const px = cx + x * scale; const py = cy + y * scale;
      const a = baseAlpha * alphaScale * (0.55 + 0.45 * seeds[i]);
      ctx.fillStyle = `rgba(${cr | 0}, ${cg | 0}, ${cb | 0}, ${a})`;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function loop() {
    time += 0.016;
    draw();
    dirty = false;
    if (running) raf = requestAnimationFrame(loop);
  }

  function kick() { if (!raf) { raf = requestAnimationFrame(loop); } }

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  window.addEventListener("resize", resize, { passive: true });

  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); };
  document.addEventListener("visibilitychange", onVis);

  if (running) kick(); else { draw(); }

  return {
    rebuild,
    resize,
    /** pos = sceneIndex + localProgress; colors are CSS color/var strings. */
    setState(nextPos, nextColorA, nextColorB) {
      pos = nextPos;
      if (nextColorA) { cssColorA = nextColorA; colorA = resolveColor(nextColorA, cssColorA); }
      if (nextColorB) { cssColorB = nextColorB; colorB = resolveColor(nextColorB, cssColorA); }
      dirty = true;
      if (!running) { cancelAnimationFrame(raf); raf = 0; draw(); }
      else kick();
    },
    redraw() { cancelAnimationFrame(raf); raf = 0; draw(); },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("resize", resize); document.removeEventListener("visibilitychange", onVis); },
    get reduced() { return reduced; },
  };
}
