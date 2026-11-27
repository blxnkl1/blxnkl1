/* ---------------------------------------------------------------------------
   Project + division data for the isolated prototype.

   CONTENT POLICY (mirrors production `src/content/*`):
   - Only facts that are available and verified are presented as real.
   - `review: "verified"`  = facts checked against the project's own README /
                             owner-nominated source in this environment.
   - `review: "draft"`     = owner-nominated name; public description, status
                             or links NOT verified. Rendered with a visible
                             notice. Nothing is invented.
   - `review: "placeholder"`= prototype-only stand-in panel to demonstrate the
                             spatial layout. Clearly marked. No real claims.
   - The `1000+ downloads` metric on Infinite Toolbox is USER-PROVIDED for this
     prototype and is shown verbatim; it is not independently verified and not
     converted to a precise number. No other metrics are added.
--------------------------------------------------------------------------- */

export const DIVISIONS = [
  {
    id: "apps",
    index: "01",
    name: "blxnkl1 apps",
    accent: "var(--div-apps)",
    shape: "grid",
    tagline: "Software that reaches people.",
    description:
      "Applications and software products built inside the group — web platforms, desktop tools, and shared product infrastructure.",
    focus: ["Web applications", "Desktop software", "Developer tools", "Product infrastructure"],
  },
  {
    id: "labs",
    index: "02",
    name: "blxnkl1 labs",
    accent: "var(--div-labs)",
    shape: "neural",
    tagline: "Research before it becomes a product.",
    description:
      "The research and development wing: applied AI, experimental engineering, and long-horizon work that later becomes a product or technical publication.",
    focus: ["Applied AI", "Experimental systems", "Performance and graphics research", "Technical writing"],
  },
  {
    id: "games",
    index: "03",
    name: "blxnkl1 games",
    accent: "var(--div-games)",
    shape: "knot",
    tagline: "Worlds worth playing in.",
    description:
      "Game development and interactive entertainment — mechanics, engines, and art direction that make a world feel alive.",
    focus: ["Game development", "Interactive experiences", "Engines and tooling", "Narrative systems"],
  },
  {
    id: "sec",
    index: "04",
    name: "blxnkl1 sec",
    accent: "var(--div-sec)",
    shape: "lattice",
    tagline: "Built to hold under pressure.",
    description:
      "Information security products and security engineering: defensive tooling, analysis, and research that keeps systems trustworthy.",
    focus: ["Security engineering", "Defensive tooling", "Threat analysis", "Secure systems research"],
  },
];

export function divisionById(id) {
  return DIVISIONS.find((d) => d.id === id) || DIVISIONS[0];
}

/* Spatial placement for the gallery. Tuned by hand; reduced on mobile. */
export const PROJECTS = [
  {
    slug: "infinite-toolbox",
    name: "Infinite Toolbox",
    division: "apps",
    status: "released",
    type: "tool",
    review: "verified",
    summary:
      "An open-source collection of small, dependable command-line developer tools. Every tool runs locally; no platform account, no API key, no background service, no telemetry.",
    tags: ["Developer tools", "CLI", "Local-first", "Open source", "MIT per tool"],
    technology: ["Python 3.12+", "Node.js 18+", "TypeScript", "Typer + Rich"],
    metric: { label: "1000+ downloads", source: "User-provided for this prototype; not independently verified", verifiedOnline: false },
    links: {
      repository: "https://github.com/erfmollaey/infinite-toolbox",
      repositoryNote: "Source repository path read from the project's own README; not verified online in this environment.",
    },
    image: "./assets/infinite-toolbox-logo.webp",
    tools: [
      { name: "EnvGuard", what: "Environment configuration checks; never prints secret values." },
      { name: "Infinity MCP Toolbox", what: "Gives AI assistants project structure, Git state, env templates, dependencies." },
      { name: "PortPilot", what: "Finds which process owns a port and frees it safely." },
    ],
    /* spatial layout (desktop); mobile collapses to a readable list */
    placement: { x: "-150px", y: "-40px", z: "40px", rx: "4deg", ry: "-12deg", s: "1.06", w: "320px", h: "330px", layer: 6 },
    featured: true,
    art: "logo",
  },
  {
    slug: "fukan",
    name: "Fukan",
    division: "apps",
    status: "in-development",
    type: "product",
    review: "draft",
    summary: "Owner-nominated blxnkl1 apps product. Public description, status and links are pending verification.",
    tags: [],
    technology: null,
    links: {},
    placement: { x: "150px", y: "-120px", z: "-60px", rx: "-3deg", ry: "10deg", s: "0.92", w: "250px", h: "280px", layer: 4 },
    art: "mark",
  },
  {
    slug: "damyar",
    name: "Damyar",
    division: "apps",
    status: "in-development",
    type: "product",
    review: "draft",
    summary: "Owner-nominated blxnkl1 apps product. Public description, status and links are pending verification.",
    tags: [],
    technology: null,
    links: {},
    placement: { x: "170px", y: "120px", z: "-90px", rx: "5deg", ry: "8deg", s: "0.88", w: "240px", h: "270px", layer: 3 },
    art: "mark",
  },
  {
    slug: "tachyon",
    name: "Tachyon",
    division: "labs",
    status: "research",
    type: "research",
    review: "draft",
    summary: "A research initiative tracked under blxnkl1 labs. Scope and findings are pending verification; nothing has been published as a product.",
    tags: [],
    technology: null,
    links: {},
    placement: { x: "-200px", y: "140px", z: "-120px", rx: "-4deg", ry: "-9deg", s: "0.9", w: "250px", h: "270px", layer: 2 },
    art: "mark",
  },
  {
    slug: "mcci",
    name: "MCCI",
    division: "labs",
    status: "in-development",
    type: "development",
    review: "draft",
    summary: "A development project tracked under blxnkl1 labs. Public description and current status are pending verification.",
    tags: [],
    technology: null,
    links: {},
    placement: { x: "-40px", y: "190px", z: "-160px", rx: "3deg", ry: "4deg", s: "0.84", w: "240px", h: "250px", layer: 1 },
    art: "mark",
  },
  {
    slug: "tesseract",
    name: "Tesseract",
    division: "sec",
    status: "research",
    type: "research",
    review: "draft",
    summary: "A security research track under blxnkl1 sec. Public scope and results are pending verification; no capability claims are made.",
    tags: [],
    technology: null,
    links: {},
    placement: { x: "40px", y: "60px", z: "-200px", rx: "-5deg", ry: "-6deg", s: "0.8", w: "230px", h: "250px", layer: 1 },
    art: "mark",
  },
];

export function projectBySlug(slug) {
  return PROJECTS.find((p) => p.slug === slug);
}

export const STATUS_LABEL = {
  research: "Research",
  "in-development": "In development",
  beta: "Beta",
  released: "Released",
  paused: "Paused",
  archived: "Archived",
};

export const REVIEW_LABEL = {
  verified: "Verified",
  draft: "Draft · unverified",
  placeholder: "Placeholder · prototype only",
};

/* re-exported for clarity in markup */
export const BRAND_MARK_SVG = `
<svg viewBox="0 0 64 56" fill="none" aria-hidden="true" focusable="false">
  <path d="M21 3.5H7.5V52.5H21" stroke="currentColor" stroke-width="6" stroke-linejoin="miter"/>
  <path d="M43 3.5H56.5V52.5H43" stroke="currentColor" stroke-width="6" stroke-linejoin="miter"/>
</svg>`;
