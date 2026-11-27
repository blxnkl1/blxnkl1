import Link from "next/link";
import { divisions } from "@/content/divisions";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";

export default function HomeHero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section className="relative flex min-h-[88svh] items-center pt-14 pb-20 md:min-h-[92svh] md:pt-20">
      <div className="page-shell relative z-10 w-full animate-fade-up">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">
              {dict.home.hero.kicker}
              <span aria-hidden="true" className="text-primary">
                [ ]
              </span>
            </p>

            <h1 className="display mt-6 text-fg" aria-label={dict.home.hero.title}>
              {dict.home.hero.titleLines.map((line, index) => (
                <span key={line} aria-hidden="true" className="block">
                  {index === dict.home.hero.titleLines.length - 1 ? (
                    <>
                      {line.replace(/\.$/, "")}
                      <span className="text-primary">.</span>
                    </>
                  ) : (
                    line
                  )}
                </span>
              ))}
            </h1>

            <p className="mt-7 text-lg text-primary md:text-xl">{dict.home.hero.subtitle}</p>
            <p className="body-copy mt-4 max-w-xl">{dict.home.hero.description}</p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href={localeHref(locale, "/#divisions")} className="btn btn-solid">
                {dict.actions.exploreDivisions}
                <span aria-hidden="true">↓</span>
              </Link>
              <Link href={localeHref(locale, "/products")} className="btn">
                {dict.actions.viewProducts}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="mono-label">{dict.home.hero.divisionsLabel}</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {divisions.map((division) => (
                <li key={division.id}>
                  <Link
                    href={localeHref(locale, division.path)}
                    className="group flex items-center justify-between gap-4 py-3.5"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: `var(--div-${division.id})` }}
                      />
                      <span className="truncate text-sm font-medium transition-colors group-hover:text-primary">
                        {division.name}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-faint">{division.index}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.home.hero.scrollHint}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">Blank the First</span>
        </div>
      </div>
    </section>
  );
}
