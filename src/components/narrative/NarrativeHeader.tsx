"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandMark from "@/components/brand/BrandMark";
import type { NarrativeContent } from "@/content/narrative";
import { localeHref, localeMeta, locales, swapLocalePath, type Locale } from "@/i18n/config";

interface NarrativeHeaderProps {
  locale: Locale;
  content: NarrativeContent;
  theme: "dark" | "light";
  menuOpen: boolean;
  onMenuToggle: () => void;
  onThemeToggle: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
}

export default function NarrativeHeader({
  locale,
  content,
  theme,
  menuOpen,
  onMenuToggle,
  onThemeToggle,
  menuButtonRef,
}: NarrativeHeaderProps) {
  const pathname = usePathname() ?? "/";
  const ui = content.ui;
  const themeLabel = theme === "dark" ? ui.themeLight[locale] : ui.themeDark[locale];

  return (
    <header className="narrative-header">
      <Link href={localeHref(locale, "/")} className="narrative-brand" aria-label="blxnkl1 — Blank the First">
        <BrandMark className="narrative-brand-mark" glow strokeWidth={5.2} />
        <span className="narrative-wordmark">blxnkl1</span>
      </Link>

      <div className="narrative-controls">
        <nav className="narrative-locale" aria-label={ui.language[locale]}>
          {locales.map((target, index) => (
            <span key={target} className="narrative-locale-item">
              {index > 0 ? (
                <span aria-hidden="true" className="narrative-locale-sep">
                  /
                </span>
              ) : null}
              <Link
                href={swapLocalePath(pathname, target)}
                hrefLang={localeMeta[target].htmlLang}
                lang={localeMeta[target].htmlLang}
                aria-current={target === locale ? "true" : undefined}
                className={target === locale ? "is-current" : undefined}
              >
                {localeMeta[target].shortLabel}
              </Link>
            </span>
          ))}
        </nav>

        <button
          type="button"
          onClick={onThemeToggle}
          className="narrative-icon-btn"
          aria-label={themeLabel}
          title={themeLabel}
        >
          {theme === "dark" ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="4" />
              <path
                d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M20 14.5A8 8 0 019.5 4a8.5 8.5 0 1010.5 10.5z" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={onMenuToggle}
          className="narrative-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="narrative-menu"
        >
          {menuOpen ? ui.menuClose[locale] : ui.menuOpen[locale]}
        </button>
      </div>
    </header>
  );
}
