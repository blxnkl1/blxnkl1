/* Project detail rendering. Natural scroll. No invented facts. */
import { projectBySlug, divisionById, STATUS_LABEL, REVIEW_LABEL, BRAND_MARK_SVG, PROJECTS } from "./projects.js";

function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

const params = new URLSearchParams(window.location.search);
const slug = params.get("slug") || "infinite-toolbox";
const p = projectBySlug(slug);
const root = document.querySelector("[data-project-root]");
const out = document.querySelector("[data-project-out]");

if (!p) {
  out.innerHTML = `
    <h1>Project not found</h1>
    <p class="lead">No project with slug <code>${esc(slug)}</code> exists in this prototype. Nothing has been invented.</p>
    <p><a class="btn" href="./index.html#scene-projects">← Back to gallery</a></p>`;
  document.title = "Not found · blxnkl1 prototype";
} else {
  const div = divisionById(p.division);
  const verified = p.review === "verified";
  root.setAttribute("data-division", p.division);
  document.title = `${p.name} · blxnkl1 prototype`;

  const reviewBadge = `<span class="badge ${verified ? "badge-verified" : "badge-draft"}">${esc(REVIEW_LABEL[p.review] || p.review)}</span>`;
  const statusLabel = STATUS_LABEL[p.status] || p.status;

  const previews = `
    <div class="preview-grid" aria-label="Visual previews">
      ${p.image ? `<div class="preview"><img src="${esc(p.image)}" alt="${esc(p.name)} logo"></div>` : `<div class="preview" aria-hidden="true">${BRAND_MARK_SVG}</div>`}
      <div class="preview" aria-hidden="true" style="background-image:linear-gradient(var(--grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--grid-line) 1px,transparent 1px);background-size:16px 16px;color:var(--accent)">${BRAND_MARK_SVG}</div>
    </div>
    <p class="proto-note">Visual previews: ${p.image ? "the project's own logo where available" : "no verified screenshot available — abstract brand-mark composition shown"}; second tile is a prototype placeholder, not a product screenshot.</p>`;

  const tech = p.technology && p.technology.length
    ? `<ul class="link-list">${p.technology.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><p class="proto-note">Technology listed only where verified from the project's own README. </p>`
    : `<p class="muted">Not available — no verified technology information. <span class="badge badge-placeholder">placeholder</span></p>`;

  const links = [];
  if (p.links?.repository) links.push(`<li><a href="${esc(p.links.repository)}" rel="noopener noreferrer">Source repository</a> <span class="badge badge-draft">unverified online</span>${p.links.repositoryNote ? `<br><small class="muted">${esc(p.links.repositoryNote)}</small>` : ""}</li>`);
  if (p.links?.website) links.push(`<li><a href="${esc(p.links.website)}" rel="noopener noreferrer">Website</a></li>`);
  const linksHtml = links.length ? `<ul class="link-list">${links.join("")}</ul>` : `<p class="muted">No valid external links available. <span class="badge badge-placeholder">placeholder</span></p>`;

  const tools = p.tools?.length ? `<h2>What's inside</h2><ul class="tool-list">${p.tools.map((t) => `<li><b>${esc(t.name)}</b> — ${esc(t.what)}</li>`).join("")}</ul>` : "";

  const metric = p.metric ? `<p><span class="metric"><b>${esc(p.metric.label)}</b><small>${esc(p.metric.source)}</small></span></p>` : "";

  const notice = verified
    ? `<p class="proto-note"><b>Verified in this prototype:</b> facts sourced from the project's own README in this environment. ${p.metric ? "The <b>" + esc(p.metric.label) + "</b> metric is user-provided and not independently verified." : ""}</p>`
    : `<p class="proto-note"><b>Draft / unverified.</b> This is an owner-nominated name. Public description, status, technology and links are not verified and are shown as clearly-marked placeholders. Nothing is invented.</p>`;

  const related = PROJECTS.filter((x) => x.slug !== p.slug && x.division === p.division).slice(0, 3);

  out.innerHTML = `
    <p class="eyebrow" style="--accent:${div.accent}">${esc(div.name)} · ${esc(p.type)}</p>
    <h1>${esc(p.name)}</h1>
    <p class="lead">${esc(p.summary)}</p>
    <p style="margin-top:1rem; display:flex; gap:.5rem; flex-wrap:wrap; align-items:center;">
      <span class="badge" style="color:${div.accent};border-color:color-mix(in srgb, ${div.accent} 45%, var(--border))">${esc(div.name)}</span>
      <span class="badge">${esc(statusLabel)}</span>
      ${reviewBadge}
    </p>
    ${metric}
    ${notice}

    <div class="detail-grid">
      <section aria-labelledby="d-about">
        <h2 id="d-about">Overview</h2>
        <p class="muted">${esc(p.summary)}</p>
        ${p.tags?.length ? `<p style="margin-top:1rem">${p.tags.map((t) => `<span class="badge">${esc(t)}</span>`).join(" ")}</p>` : ""}
        ${tools}
        <h2>Project status</h2>
        <p class="muted">${verified ? esc(statusLabel) + " — status per the project's own README." : "Status: " + esc(statusLabel) + " (production marks this entry draft; not independently verified)."}</p>
      </section>

      <aside aria-label="Project facts">
        <h2 style="margin-top:0">Facts</h2>
        <dl style="margin:0">
          <div class="fact"><dt>Name</dt><dd>${esc(p.name)}</dd></div>
          <div class="fact"><dt>Division</dt><dd style="color:${div.accent}">${esc(div.name)}</dd></div>
          <div class="fact"><dt>Status</dt><dd>${esc(statusLabel)}</dd></div>
          <div class="fact"><dt>Type</dt><dd>${esc(p.type)}</dd></div>
          <div class="fact"><dt>Review</dt><dd>${esc(REVIEW_LABEL[p.review] || p.review)}</dd></div>
          ${p.metric ? `<div class="fact"><dt>Metric</dt><dd><b>${esc(p.metric.label)}</b> <small class="muted">(user-provided)</small></dd></div>` : `<div class="fact"><dt>Metric</dt><dd class="muted">Not available</dd></div>`}
        </dl>
        <h2>Technology</h2>
        ${tech}
        <h2>Links</h2>
        ${linksHtml}
      </aside>
    </div>

    <section aria-labelledby="d-previews"><h2 id="d-previews">Visual previews</h2>${previews}</section>

    ${related.length ? `<section aria-labelledby="d-related"><h2 id="d-related">More in ${esc(div.name)}</h2><ul class="link-list">${related.map((r) => `<li><a href="./project.html?slug=${esc(r.slug)}">${esc(r.name)}</a> <span class="badge badge-draft">${esc(REVIEW_LABEL[r.review] || r.review)}</span></li>`).join("")}</ul></section>` : ""}

    <p style="margin-top:2.5rem"><a class="btn" href="./index.html#scene-projects">← Back to spatial gallery</a> <a class="btn" href="./division.html?id=${esc(p.division)}">${esc(div.name)} →</a></p>`;
}
