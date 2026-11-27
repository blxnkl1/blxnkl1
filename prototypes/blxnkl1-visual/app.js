/* ---------------------------------------------------------------------------
   Scene controller + interactions for the isolated blxnkl1 prototype.

   HYBRID SCROLL MODEL
   - Controlled scenes on the homepage: native document scrolling (we NEVER
     preventDefault wheel/touch), scroll-snap, scroll-driven morph + reveal,
     explicit forward/backward + direct scene navigation, keyboard support,
     and a `transitioning` guard for discrete steps so repeated input during a
     transition cannot cause unpredictable skipping.
   - Natural scrolling pages (project detail, division, long-form): no scene
     machinery at all.
   - Reduced motion: no smooth scroll, no snap, no drift, instant morph snap,
     reveal always on, scroll hint static.
--------------------------------------------------------------------------- */

import { createMorph } from "./morph.js";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.remove("no-js");
document.documentElement.classList.add("js");

/* ---- Theme --------------------------------------------------------------- */

const THEME_KEY = "blxnkl1-proto-theme";

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

let morph = null;

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
  const toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    toggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
    const label = toggle.querySelector("[data-theme-label]");
    if (label) label.textContent = theme === "light" ? "Light" : "Dark";
  }
  // re-resolve canvas colours for the new theme
  requestAnimationFrame(() => { if (morph) refreshMorph(); });
}

function initTheme() {
  applyTheme(currentTheme());
  document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
    applyTheme(currentTheme() === "light" ? "dark" : "light");
  });
  // react to system changes only if the user hasn't chosen
  window.matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", (e) => {
    let stored = null; try { stored = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
    if (!stored) applyTheme(e.matches ? "light" : "dark");
  });
}

/* ---- Colour resolution --------------------------------------------------- */

function resolveColor(css, host = document.body) {
  const probe = document.createElement("span");
  probe.style.color = css;
  probe.style.position = "absolute"; probe.style.opacity = "0"; probe.style.pointerEvents = "none";
  host.appendChild(probe);
  const out = getComputedStyle(probe).color;
  probe.remove();
  return out;
}

function sceneAccent(el) { return resolveColor("var(--accent)", el); }

/* ---- Scene controller ---------------------------------------------------- */

const scenes = Array.from(document.querySelectorAll(".scene"));
const total = scenes.length;
const TOTAL_LABEL = String(total).padStart(2, "0");
let activeIndex = 0;
let transitioning = false;
let scrollRaf = 0;

const progressCurrent = document.getElementById("scene-current");
const progressTotal = document.getElementById("scene-total");
const rail = document.querySelector("[data-scene-rail]");
const scrollIndicator = document.querySelector("[data-scroll-indicator]");
const scrollIndicatorLabel = document.querySelector("[data-scroll-indicator-label]");

if (progressTotal) progressTotal.textContent = TOTAL_LABEL;

function sceneOffsets() { return scenes.map((s) => s.offsetTop); }

function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

function scenePos() {
  const offsets = sceneOffsets();
  const y = window.scrollY + window.innerHeight * 0.5;
  let i = 0;
  while (i < scenes.length - 1 && y > offsets[i + 1]) i += 1;
  const start = offsets[i];
  const end = offsets[i + 1] ?? offsets[i] + scenes[i].offsetHeight;
  const seg = Math.max(1, end - start);
  return i + clamp((y - start) / seg, 0, 1);
}

function computeActive() {
  const mid = window.innerHeight / 2;
  let idx = 0;
  scenes.forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) idx = k; });
  // fall back to nearest by top
  if (scenes.length) {
    let best = 0; let bestDist = Infinity;
    scenes.forEach((s, k) => { const d = Math.abs(s.getBoundingClientRect().top - mid); if (d < bestDist) { bestDist = d; best = k; } });
    // prefer scene covering mid
    const covering = scenes.findIndex((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
    idx = covering >= 0 ? covering : best;
  }
  return idx;
}

function refreshMorph() {
  if (!morph) return;
  const pos = scenePos();
  const from = clamp(Math.floor(pos), 0, total - 1);
  const to = clamp(from + 1, 0, total - 1);
  const a = scenes[from] ? sceneAccent(scenes[from]) : null;
  const b = scenes[to] ? sceneAccent(scenes[to]) : a;
  morph.setState(pos, a, b);
}

function updateScenes() {
  const vh = window.innerHeight || 1;
  scenes.forEach((s, k) => {
    const r = s.getBoundingClientRect();
    const h = r.height || vh;
    const p = clamp((vh - r.top) / (h + vh), 0, 1);
    s.style.setProperty("--progress", String(clamp(-r.top / h, 0, 1)));
    s.style.setProperty("--enter", String(p));
  });

  const idx = computeActive();
  if (idx !== activeIndex) {
    activeIndex = idx;
    scenes.forEach((s, k) => s.classList.toggle("is-active", k === idx));
    if (progressCurrent) progressCurrent.textContent = String(idx + 1).padStart(2, "0");
    rail?.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-current", k === idx ? "true" : "false"));
  }
  // always mark active on first paint
  scenes.forEach((s, k) => s.classList.toggle("is-active", k === activeIndex));

  // scroll indicator: hide on last scene / at bottom
  if (scrollIndicator) {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const hide = idx >= total - 1 || atBottom;
    scrollIndicator.classList.toggle("is-hidden", hide);
    if (scrollIndicatorLabel) scrollIndicatorLabel.textContent = hide ? "End of homepage" : "Scroll to continue";
  }

  refreshMorph();
}

function onScroll() {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; updateScenes(); });
}

function goToScene(i) {
  const target = clamp(i, 0, total - 1);
  const scene = scenes[target];
  if (!scene) return;
  transitioning = true;
  window.scrollTo({ top: scene.offsetTop, behavior: reduced ? "auto" : "smooth" });
  // release after smooth scroll settles; collapse repeated input during transition
  window.clearTimeout(goToScene._t);
  goToScene._t = window.setTimeout(() => { transitioning = false; updateScenes(); }, reduced ? 0 : 650);
}

function step(dir) { if (transitioning) return; goToScene(activeIndex + dir); }

function isInteractiveTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || tag === "A" || el.isContentEditable;
}

function initScenes() {
  if (!scenes.length) return;

  // morph canvas
  const canvas = document.getElementById("morph");
  if (canvas) {
    morph = createMorph(canvas, {});
    morph.rebuild(scenes.map((s) => s.dataset.shape || "brackets"));
  }

  // build scene rail (direct scene navigation)
  if (rail) {
    const ol = document.createElement("ol");
    scenes.forEach((s, k) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-current", k === 0 ? "true" : "false");
      btn.setAttribute("aria-label", `Go to scene ${k + 1} of ${total}: ${s.dataset.title || s.id}`);
      btn.innerHTML = `<span class="label" aria-hidden="true">${String(k + 1).padStart(2, "0")} ${escapeHtml(s.dataset.title || "")}</span><span class="bar" aria-hidden="true"></span>`;
      btn.addEventListener("click", () => goToScene(k));
      li.appendChild(btn); ol.appendChild(li);
    });
    rail.appendChild(ol);
    rail.setAttribute("aria-label", "Scene navigation");
  }

  // explicit prev/next buttons
  document.querySelectorAll("[data-scene-step]").forEach((b) => {
    b.addEventListener("click", () => step(Number(b.getAttribute("data-scene-step")) || 0));
  });

  // keyboard: arrows / page / home / end — never hijack when typing or on a control
  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (isInteractiveTarget(document.activeElement)) return;
    const keys = {
      ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1,
    };
    if (e.key in keys) { e.preventDefault(); step(keys[e.key]); }
    else if (e.key === "Home") { e.preventDefault(); goToScene(0); }
    else if (e.key === "End") { e.preventDefault(); goToScene(total - 1); }
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  // initial
  scenes[0]?.classList.add("is-active");
  updateScenes();
  requestAnimationFrame(updateScenes);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---- Spatial gallery: subtle pointer tilt (never required) --------------- */

function initGallery() {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.querySelectorAll(".gallery").forEach((gallery) => {
    const panels = Array.from(gallery.querySelectorAll(".panel"));
    panels.forEach((panel) => {
      // copy static placement into CSS vars if not already set inline
      if (!panel.style.getPropertyValue("--x") && panel.dataset.x) {
        for (const k of ["x", "y", "z", "rx", "ry", "s"]) {
          const v = panel.dataset[k]; if (v != null) panel.style.setProperty(`--${k}`, v);
        }
      }
    });
    if (reduced || !fine || window.innerWidth < 760) return;
    panels.forEach((panel) => {
      const baseRx = panel.style.getPropertyValue("--rx") || "0deg";
      const baseRy = panel.style.getPropertyValue("--ry") || "0deg";
      panel.addEventListener("pointermove", (e) => {
        const r = panel.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        panel.style.setProperty("--ry", `calc(${baseRy} + ${nx * 4}deg)`);
        panel.style.setProperty("--rx", `calc(${baseRx} + ${-ny * 4}deg)`);
      });
      panel.addEventListener("pointerleave", () => {
        panel.style.setProperty("--ry", baseRy);
        panel.style.setProperty("--rx", baseRx);
      });
    });
  });
}

/* ---- Go ------------------------------------------------------------------ */

initTheme();
initScenes();
initGallery();
