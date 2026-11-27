"use client";

import { useResolvedTheme } from "@/components/system/useResolvedTheme";
import { THEME_STORAGE_KEY } from "@/lib/theme";

interface ThemeToggleProps {
  labelToLight: string;
  labelToDark: string;
}

/**
 * Writes the theme to <html data-theme> and localStorage. The attribute is the
 * single source of truth, so no context provider is needed and there is no
 * hydration mismatch (ThemeScript has already set it before paint).
 */
export default function ThemeToggle({ labelToLight, labelToDark }: ThemeToggleProps) {
  const theme = useResolvedTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";
  const label = theme === "dark" ? labelToLight : labelToDark;

  const toggle = () => {
    const root = document.documentElement;
    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Storage can be unavailable in private mode — the attribute still works.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-muted transition-colors hover:border-primary hover:text-primary"
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M20 14.5A8 8 0 019.5 4a8.5 8.5 0 1010.5 10.5z" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}
