/**
 * English UI dictionary. This file is the source of truth for the Dictionary
 * type, so every other locale must match its shape exactly.
 */
export const en = {
  meta: {
    siteName: "blxnkl1",
    brandTitle: "Blank the First",
    tagline: "Building Beyond the Known.",
    description:
      "blxnkl1 — Blank the First. An independent technology group building its own software, research, games, and security products.",
    localeName: "English",
  },
  nav: {
    home: "Home",
    divisions: "Divisions",
    products: "Products",
    projects: "Projects",
    about: "About",
    updates: "Updates",
    allDivisions: "All divisions",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuLabel: "Main navigation",
    skip: "Skip to content",
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
    language: "Language",
    languageSwitch: "Switch language",
    github: "GitHub",
  },
  sectionNav: {
    label: "On this page",
    research: "Research",
    explore: "Other divisions",
  },
  actions: {
    exploreDivisions: "Explore divisions",
    viewProducts: "View products",
    viewProjects: "View project index",
    viewAll: "View all",
    viewDivision: "Open division",
    openProduct: "View product",
    readUpdate: "Read update",
    backToProducts: "All products",
    backHome: "Back to home",
    allDivisions: "All divisions",
    learnMore: "Learn more",
    openOnGithub: "Open on GitHub",
  },
  labels: {
    division: "Division",
    status: "Status",
    type: "Type",
    updated: "Updated",
    published: "Published",
    filters: "Filters",
    filterDivision: "Filter by division",
    filterStatus: "Filter by status",
    filterType: "Filter by type",
    results: "{shown} of {total} entries",
    clearFilters: "Clear filters",
    draft: "Draft",
    draftTitle: "Awaiting verification",
    draftBody:
      "This entry has not been verified by the blxnkl1 team yet, so only its name and division are published. No dates, links, or capability claims appear until the owner confirms them.",
    pendingLinks: "No public link has been confirmed for this entry yet.",
    website: "Website",
    repository: "Repository",
    focus: "Focus",
    products: "Products",
    projects: "Projects",
    tags: "Topics",
    all: "All",
  },
  statuses: {
    research: "Research",
    "in-development": "In development",
    beta: "Beta",
    released: "Released",
    paused: "Paused",
    archived: "Archived",
  },
  types: {
    product: "Product",
    research: "Research",
    development: "Development",
    tool: "Tool",
  },
  updateKinds: {
    product: "Product",
    release: "Release",
    research: "Research",
    brand: "Brand",
  },
  home: {
    hero: {
      kicker: "Independent technology group",
      title: "BLANK THE FIRST.",
      titleLines: ["BLANK THE", "FIRST."],
      subtitle: "Building Beyond the Known.",
      description:
        "We engineer software, explore emerging technologies, create games, and develop security solutions.",
      scrollHint: "Scroll to explore",
      divisionsLabel: "Four divisions. One group.",
    },
    divisions: {
      eyebrow: "Divisions",
      title: "Four divisions. One engineering culture.",
      description:
        "Each division owns its products, research, and roadmap, while sharing the same brand, standards, and vocabulary.",
    },
    products: {
      eyebrow: "Featured products",
      title: "Products we build and own.",
      description:
        "Software developed inside blxnkl1 rather than for clients. Entries marked as drafts are awaiting verification before public release.",
      cta: "All products",
    },
    projects: {
      eyebrow: "Project index",
      title: "Everything in the open index.",
      description:
        "Products, research initiatives, and engineering projects across all four divisions — filterable by division, status, and type.",
      cta: "Open the project index",
    },
    research: {
      eyebrow: "Research & innovation",
      title: "Research before it becomes a product.",
      description:
        "blxnkl1 labs holds the long-horizon work: applied AI, experimental engineering, and systems research. Research is published only after the team verifies it.",
      note: "Research items are listed as initiatives, never as shipped capabilities.",
      points: [
        {
          title: "Applied AI",
          body: "Models and tooling applied to real product problems, with an emphasis on running them cheaply and transparently.",
        },
        {
          title: "Systems & performance",
          body: "Rendering, graphics pipelines, and the performance work that makes ambitious interfaces usable on ordinary devices.",
        },
        {
          title: "Security research",
          body: "Defensive engineering and threat analysis carried out under blxnkl1 sec, published only when it is safe to disclose.",
        },
      ],
    },
    about: {
      eyebrow: "About blxnkl1",
      title: "An independent group, not a service agency.",
      paragraphs: [
        "blxnkl1 — Blank the First — builds and owns its own technology products. The name is the starting point: an empty pair of brackets that a product, a paper, or a game eventually fills.",
        "The group is organised as four divisions that share one engineering culture. They research together, ship separately, and answer to the same standards.",
      ],
      cta: "Read our philosophy",
    },
    updates: {
      eyebrow: "Latest",
      title: "Releases, research notes, and announcements.",
      description: "Product news, release notes, research updates, and brand announcements from across the group.",
      cta: "All updates",
      empty: "No updates have been published yet.",
    },
  },
  divisionPage: {
    eyebrow: "Division",
    focusTitle: "Focus",
    productsTitle: "Products",
    projectsTitle: "Projects",
    emptyProducts: "No public product has been verified for this division yet.",
    emptyProjects: "No public project has been verified for this division yet.",
    ctaTitle: "Continue through the group.",
    ctaBody: "Every division shares the same engineering standards — and the same brand.",
    ctaButton: "All divisions",
  },
  productsPage: {
    title: "Products",
    description: "Software products built and owned by blxnkl1, across all four divisions.",
    draftNotice:
      "Entries labelled Draft await owner verification. No release dates, downloads, or repository links are published until they are confirmed.",
    empty: "No products have been verified yet.",
  },
  productPage: {
    back: "All products",
    aboutTitle: "About this product",
    pendingDescription:
      "The public description for this product is pending verification by the blxnkl1 team, so it is intentionally not written here.",
    linksTitle: "Links",
    noLinks: "No public website or repository has been confirmed for this product yet.",
    divisionTitle: "Developed by",
    draftLabel: "Draft entry",
  },
  projectsPage: {
    title: "Projects",
    description:
      "The full index of public products, research initiatives, and engineering projects from all four divisions.",
    draftNotice:
      "Draft entries are real project names whose public details are still being verified. Research is never presented as a released product.",
    empty: "No entries match these filters.",
    noEntries: "No public projects have been verified yet.",
  },
  aboutPage: {
    title: "About blxnkl1",
    intro:
      "blxnkl1 — Blank the First — is an independent technology group that builds, researches, and ships its own products. The brackets in the name are deliberate: an empty frame that work has to fill.",
    sections: [
      {
        title: "Philosophy",
        body: "The brand symbol is a pair of empty brackets. It stands for a starting point rather than a trophy: the space is defined, the content is still to be built. Everything published under blxnkl1 has to earn its place inside those brackets.",
      },
      {
        title: "Mission",
        body: "Build technology products the group can stand behind — software, research, games, and security tooling — and present them honestly, including what is unfinished.",
      },
      {
        title: "Vision",
        body: "A small independent group whose products are used because they are good, not because they were marketed hardest. The four divisions are the long-term structure for that work.",
      },
      {
        title: "How the group works",
        body: "Products are owned, not contracted. Divisions share research and infrastructure, but each one carries its own roadmap and its own public catalogue. Nothing is announced as released before it is.",
      },
    ],
    principlesTitle: "Operating principles",
    principles: [
      {
        title: "Own the product",
        body: "blxnkl1 builds what it can maintain and evolve. There is no client-services layer behind the site.",
      },
      {
        title: "Verify before publishing",
        body: "Catalogue entries are marked as drafts until the team confirms status and scope. Research is never described as a shipped capability.",
      },
      {
        title: "Respect the device",
        body: "Visual ambition is bounded by performance. Effects degrade, content does not.",
      },
      {
        title: "Accessible by default",
        body: "Both themes, both languages, and both directions are first-class: keyboard navigation and contrast are requirements, not extras.",
      },
    ],
    divisionsTitle: "The four divisions",
    ctaTitle: "See what is being built.",
    ctaBody: "Start from a division, or open the full project index.",
  },
  updatesPage: {
    title: "Updates",
    description: "Product announcements, release notes, research updates, and important brand news.",
    empty: "No updates have been published yet.",
    emptyHint: "Published entries from the content system will appear here.",
  },
  footer: {
    blurb:
      "Independent technology group. Software, research, games, and security products built and owned by blxnkl1.",
    divisionsTitle: "Divisions",
    exploreTitle: "Explore",
    connectTitle: "Connect",
    contactNote: "For general enquiries, open an issue in the public repository.",
    rights: "© {year} blxnkl1 — Blank the First. All rights reserved.",
    languageLabel: "Language",
    themeLabel: "Theme",
  },
  notFound: {
    title: "This page is blank.",
    description:
      "The address you followed does not exist — or the work behind it has not been made public yet.",
    cta: "Back to home",
    code: "404",
  },
  a11y: {
    particles: "Decorative particle field forming the blxnkl1 brackets",
    external: "opens in a new tab",
    currentPage: "Current page",
    breadcrumb: "Breadcrumb",
  },
};

export type Dictionary = typeof en;
