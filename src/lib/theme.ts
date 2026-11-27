/**
 * Theme storage key shared by the pre-paint script (server component) and the
 * client toggle. Kept in a plain module: importing a value from a
 * `"use client"` module into a server component yields an unusable client
 * reference, which would break the bootstrap script.
 */
export const THEME_STORAGE_KEY = "blxnkl1-theme";
