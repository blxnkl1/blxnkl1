/**
 * Theme storage key shared by the pre-paint script (server component) and the
 * client toggle. Kept in a plain module: importing a value from a
 * `"use client"` module into a server component yields an unusable client
 * reference, which would break the bootstrap script.
 */
export const THEME_STORAGE_KEY = "blxnkl1-theme";

export type SceneTheme = "dark" | "light";

/**
 * Section 08 bracket parameters that differ per theme, kept with the theme
 * configuration so the scene never grows its own scattered light/dark branches.
 *
 * The bracket outline itself is shared (`bracketGeometry.ts`) and must not be
 * changed from here. Both themes render the exact same 3D geometry: the shared
 * extruded mark, the same `scale`, the same spacing between brackets, and the
 * same framing (`rise`). The dark theme keeps its approved appearance exactly;
 * the only per-theme differences are material/finish: base color, emissive
 * color and intensity, metalness/roughness, contrast (edge color/opacity), and
 * opacity. The light theme uses a darker, slightly stronger finish so the
 * identical mark stays clearly visible on a pale backdrop.
 */
export const FINALE_MARK_APPEARANCE = {
  dark: {
    scale: 0.7,
    rise: 0.1,
    color: "#0B3A28",
    emissive: "#0DBB70",
    emissiveIntensity: 0.42,
    metalness: 0.8,
    roughness: 0.26,
    opacity: 1,
    edgeColor: "#42E69A",
    edgeOpacity: 0.22,
  },
  light: {
    // Same scale as dark: identical 3D geometry across themes; only finish differs.
    scale: 0.7,
    rise: 0.1,
    color: "#2C7F60",
    emissive: "#0B8F57",
    emissiveIntensity: 0.18,
    // Softer, less mirror-like finish so the mark cannot mirror the pale
    // background back at the headline.
    metalness: 0.45,
    roughness: 0.5,
    opacity: 0.72,
    edgeColor: "#087A49",
    edgeOpacity: 0.1,
  },
} as const satisfies Record<SceneTheme, Record<string, number | string>>;
