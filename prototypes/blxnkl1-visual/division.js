/* Representative division-specific visual treatment. Natural scroll. No invented facts. */
import { divisionById, PROJECTS, REVIEW_LABEL, BRAND_MARK_SVG } from "./projects.js";

function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

const params = new URLSearchParams(window.location.search);
const id = params.get("id") || "apps";
const d = divisionById(id);
const root = document.querySelector("[data-division-root]");
const out = document.querySelector("[data-division-out]");

root.setAttribute("data-division", d.id);
document.title = `${d.name} · blxnkl1 prototype`;

const projects = PROJECTS.filter((p) => p.division === d.id);

out.innerHTML = `
  <p class="eyebrow" style="--accent:${d.accent}">Division ${d.index} · ${esc(d.name)}</p>
  <h1 style="color:${d.accent}">${esc(d.name)}</h1>
  <p class="lead">${esc(d.tagline)}</p>
  <p class="muted" style="margin-top:1rem; max-width:60ch">${esc(d.description)}</p>
  <p class="proto-note">Representative division-specific treatment. Accent <b style="color:${d.accent}">${d.accent}</b>, morph shape <code>${esc(d.shape)}</code>, master green unchanged. Division facts are from production content; no projects are invented.</p>

  <section aria-labelledby="d-focus" style="margin-top:2.5rem">
    <h2 id="d-focus">Focus areas</h2>
    <ul class="link-list">${d.focus.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
  </section>

  <section aria-labelledby="d-projects" style="margin-top:2.5rem">
    <h2 id="d-projects">Projects in ${esc(d.name)}</h2>
    ${projects.length ? `<ul class="link-list">${projects.map((p) => `
      <li>
        <a href="./project.html?slug=${esc(p.slug)}">${esc(p.name)}</a>
        <span class="badge ${p.review === "verified" ? "badge-verified" : "badge-draft"}">${esc(REVIEW_LABEL[p.review] || p.review)}</span>
        <br><small class="muted">${esc(p.summary)}</small>
      </li>`).join("")}</ul>`
      : `<p class="muted">No public project has been verified for this division yet. <span class="badge badge-placeholder">placeholder</span></p>`}
  </section>

  <section aria-labelledby="d-art" style="margin-top:2.5rem">
    <h2 id="d-art">Visual treatment</h2>
    <div class="preview" style="max-width:220px;color:${d.accent};border-radius:1rem">${BRAND_MARK_SVG}</div>
    <p class="muted" style="margin-top:1rem; max-width:60ch">Master <code>[ ]</code> mark unchanged; division accent applied to eyebrows, focus, links, morph colour, and panel highlights. Light and dark themes both supported.</p>
  </section>

  <p style="margin-top:2.5rem"><a class="btn" href="./index.html#scene-projects">← Spatial gallery</a></p>`;
