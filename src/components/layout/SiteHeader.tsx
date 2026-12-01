"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import ThemeToggle from "@/components/layout/ThemeToggle";
import LocaleSwitch from "@/components/layout/LocaleSwitch";
import { divisions } from "@/content/divisions";
import { primaryNav } from "@/content/navigation";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
  githubUrl: string;
}

function useActivePath() {
  const pathname = usePathname() ?? "/";
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  const withoutLocale = trimmed === "/fa" ? "/" : trimmed.replace(/^\/fa(?=\/)/, "") || "/";
  return (path: string) => (path === "/" ? withoutLocale === "/" : withoutLocale === path);
}

export default function SiteHeader({ locale, dict, githubUrl }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [divisionsOpen, setDivisionsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isActive = useActivePath();

  // Escape closes; pointer outside the disclosure closes it.
  useEffect(() => {
    if (!divisionsOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDivisionsOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) setDivisionsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [divisionsOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const navLink = (path: string, label: string, current: boolean) => (
    <Link
      key={`${path}-${label}`}
      href={localeHref(locale, path)}
      aria-current={current ? "page" : undefined}
      className={`nav-link ${current ? "text-fg" : ""}`}
    >
      {label}
    </Link>
  );

  return (
    <>
      {/*
        The mobile menu is a sibling, not a child, of <header>: the header uses
        backdrop-filter, which makes it the containing block for fixed-position
        descendants and would collapse the overlay.
      */}
      <header className="header-surface sticky top-0 z-50 border-b border-line backdrop-blur-md">
      <div className="page-shell flex h-[4.5rem] items-center justify-between gap-6">
        <Link
          href={localeHref(locale, "/")}
          className="flex items-center gap-3 text-fg"
          aria-label={`${dict.meta.siteName} — ${dict.nav.home}`}
        >
          <Image src="/brand/blxnkl1.webp" alt="" width={256} height={256} priority className="brand-logo h-7 w-7 object-contain" />
          <span className="flex flex-col leading-none">
            <span className="text-[1.05rem] font-semibold tracking-[-0.02em]">blxnkl1</span>
            <span className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.28em] text-faint">
              Blank the First
            </span>
          </span>
        </Link>

        <nav aria-label={dict.nav.menuLabel} className="hidden items-center gap-7 lg:flex">
          {navLink("/", dict.nav.home, isActive("/"))}

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setDivisionsOpen((open) => !open)}
              aria-expanded={divisionsOpen}
              aria-controls="divisions-menu"
              className={`nav-link inline-flex items-center gap-1.5 ${
                divisions.some((division) => isActive(division.path)) ? "text-fg" : ""
              }`}
            >
              {dict.nav.divisions}
              <svg
                viewBox="0 0 12 12"
                className={`h-2.5 w-2.5 transition-transform ${divisionsOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M2 4l4 4 4-4" strokeLinecap="round" />
              </svg>
            </button>

            {divisionsOpen && (
              <div
                id="divisions-menu"
                className="absolute start-0 top-full z-50 mt-3 w-72 rounded-lg border border-line bg-surface p-2 shadow-2xl"
              >
                {divisions.map((division) => (
                  <Link
                    key={division.id}
                    href={localeHref(locale, division.path)}
                    onClick={() => setDivisionsOpen(false)}
                    aria-current={isActive(division.path) ? "page" : undefined}
                    className={`block rounded-md px-3 py-2.5 transition-colors hover:bg-elevated ${
                      isActive(division.path) ? "bg-elevated" : ""
                    }`}
                    style={{ ["--accent-division" as string]: `var(--div-${division.id})` }}
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-division)]" />
                      {division.name}
                      {isActive(division.path) && (
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                          {dict.a11y.currentPage}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block ps-3.5 text-xs text-muted">{division.tagline[locale]}</span>
                  </Link>
                ))}
                <Link
                  href={localeHref(locale, "/#divisions")}
                  onClick={() => setDivisionsOpen(false)}
                  className="mt-1 block border-t border-line px-3 pt-3 pb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-faint transition-colors hover:text-primary"
                >
                  {dict.nav.allDivisions}
                </Link>
              </div>
            )}
          </div>

          {primaryNav
            .filter((item) => item.key !== "home")
            .map((item) => navLink(item.path, dict.nav[item.key], isActive(item.path)))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 md:flex">
            <LocaleSwitch locale={locale} label={dict.nav.languageSwitch} />
            <ThemeToggle labelToLight={dict.nav.themeToLight} labelToDark={dict.nav.themeToDark} />
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${dict.nav.github} (${dict.a11y.external})`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-muted transition-colors hover:border-primary hover:text-primary"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M12 .5a11.5 11.5 0 00-3.64 22.42c.58.1.79-.25.79-.55v-2.06c-3.2.7-3.88-1.36-3.88-1.36-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.7.08-.7 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.4-1.27.73-1.56-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a10.9 10.9 0 015.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .3.2.66.8.55A11.5 11.5 0 0012 .5z" />
              </svg>
            </a>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle labelToLight={dict.nav.themeToLight} labelToDark={dict.nav.themeToDark} />
            <LocaleSwitch locale={locale} label={dict.nav.languageSwitch} />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-fg lg:hidden"
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M3 7h18M3 12h18M3 17h18" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>
      </header>

      {menuOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[4.5rem] z-40 overflow-y-auto bg-bg px-5 pb-16 pt-8 lg:hidden">
          <nav aria-label={dict.nav.menuLabel} className="flex flex-col gap-1">
            <Link
              href={localeHref(locale, "/")}
              onClick={() => setMenuOpen(false)}
              aria-current={isActive("/") ? "page" : undefined}
              className="border-b border-line py-3 text-lg"
            >
              {dict.nav.home}
            </Link>

            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.nav.divisions}</p>
            {divisions.map((division) => (
              <Link
                key={division.id}
                href={localeHref(locale, division.path)}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive(division.path) ? "page" : undefined}
                className={`flex items-center gap-3 border-b border-line py-3 text-lg ${
                  isActive(division.path) ? "text-primary" : ""
                }`}
                style={{ ["--accent-division" as string]: `var(--div-${division.id})` }}
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent-division)]" />
                {division.name}
              </Link>
            ))}

            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.nav.menuLabel}</p>
            {primaryNav
              .filter((item) => item.key !== "home")
              .map((item) => (
                <Link
                  key={item.key}
                  href={localeHref(locale, item.path)}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  className="border-b border-line py-3 text-lg"
                >
                  {dict.nav[item.key]}
                </Link>
              ))}

            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-8 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted"
            >
              {dict.nav.github}
              <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
