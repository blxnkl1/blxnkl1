import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import LocaleSwitch from "@/components/layout/LocaleSwitch";
import { divisions } from "@/content/divisions";
import { exploreNav } from "@/content/navigation";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { siteConfig } from "@/lib/site";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
}

export default function SiteFooter({ locale, dict }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line bg-bg">
      <div className="page-shell grid gap-12 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link href={localeHref(locale, "/")} className="inline-flex items-center gap-3 text-fg">
            <BrandMark className="h-8 w-8 text-primary" glow />
            <span className="flex flex-col leading-none">
              <span className="text-lg font-semibold">blxnkl1</span>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-faint">Blank the First</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{dict.footer.blurb}</p>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-faint">{dict.footer.contactNote}</p>
        </div>

        <div className="md:col-span-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.footer.divisionsTitle}</h2>
          <ul className="mt-4 space-y-2.5">
            {divisions.map((division) => (
              <li key={division.id}>
                <Link
                  href={localeHref(locale, division.path)}
                  className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full opacity-70 transition-opacity group-hover:opacity-100"
                    style={{ background: `var(--div-${division.id})` }}
                  />
                  {division.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.footer.exploreTitle}</h2>
          <ul className="mt-4 space-y-2.5">
            {exploreNav.map((item) => (
              <li key={item.key}>
                <Link
                  href={localeHref(locale, item.path)}
                  className="text-sm text-muted transition-colors hover:text-fg"
                >
                  {dict.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.footer.connectTitle}</h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
              >
                {dict.nav.github}
                <span aria-hidden="true" className="text-[10px] text-faint">↗</span>
              </a>
            </li>
            <li>
              <Link
                href={localeHref(locale, "/updates")}
                className="text-sm text-muted transition-colors hover:text-fg"
              >
                {dict.nav.updates}
              </Link>
            </li>
          </ul>
          <div className="mt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.footer.languageLabel}</p>
            <div className="mt-2">
              <LocaleSwitch locale={locale} label={dict.nav.languageSwitch} />
            </div>
          </div>
        </div>
      </div>

      <div className="page-shell flex flex-col gap-3 border-t border-line py-6 text-[11px] text-faint sm:flex-row sm:items-center sm:justify-between">
        <p>{dict.footer.rights.replace("{year}", String(year))}</p>
        <p className="font-mono uppercase tracking-[0.18em]">{siteConfig.positioning}</p>
      </div>
    </footer>
  );
}
