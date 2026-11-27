/**
 * Single source of truth for external/site-level facts.
 * Only verified values belong here — no placeholder domains, emails, or handles.
 */
export const siteConfig = {
  name: "blxnkl1",
  brandMeaning: "Blank the First",
  positioning: "Independent technology group",
  /** Current production domain (kept until the owner approves a migration). */
  url: "https://teaminfinity.ir",
  /** Public repository of this site — the only GitHub URL verified in-repo. */
  github: "https://github.com/erfmollaey/teaminfinity",
} as const;
