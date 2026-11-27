"use client";

import { useEffect, useState } from "react";

export type ResolvedTheme = "dark" | "light";

export { THEME_STORAGE_KEY } from "@/lib/theme";

/**
 * Reads the theme that ThemeScript applied to <html> and keeps components in
 * sync when the toggle changes it. No provider, no hydration mismatch: the
 * attribute is the single source of truth.
 */
export function useResolvedTheme(): ResolvedTheme {
  const [theme, setTheme] = useState<ResolvedTheme>("dark");

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.dataset.theme === "light" ? "light" : "dark");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}
