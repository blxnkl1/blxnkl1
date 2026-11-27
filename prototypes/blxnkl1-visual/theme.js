/* Standalone theme toggle for natural-scroll pages (no scene controller). */
const KEY = "blxnkl1-proto-theme";
const root = document.documentElement;
function current() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }
function apply(t) {
  root.setAttribute("data-theme", t); root.style.colorScheme = t;
  try { localStorage.setItem(KEY, t); } catch { /* ignore */ }
  const btn = document.querySelector("[data-theme-toggle]");
  if (btn) {
    btn.setAttribute("aria-pressed", t === "light" ? "true" : "false");
    const l = btn.querySelector("[data-theme-label]"); if (l) l.textContent = t === "light" ? "Light" : "Dark";
  }
}
document.body?.classList.remove("no-js");
document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => apply(current() === "light" ? "dark" : "light"));
apply(current());
