import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import ParticleBackground from "@/components/visual/ParticleBackground";
import { ABOUT_SHAPES } from "@/components/visual/shapes";
import { divisions } from "@/content/divisions";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";

export default function AboutView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <>
      <ParticleBackground shapes={ABOUT_SHAPES} />
      <PageHero
        eyebrow={`${dict.meta.siteName} / ${dict.nav.about}`}
        title={dict.aboutPage.title}
        description={dict.aboutPage.intro}
      >
        <div className="mt-10 opacity-30">
          <BrandMark className="h-16 w-16 text-primary" strokeWidth={5} />
        </div>
      </PageHero>

      <div className="section-veil">
        <section className="section">
          <div className="page-shell grid gap-10 md:grid-cols-2 md:gap-x-16 md:gap-y-12">
            {dict.aboutPage.sections.map((section, index) => (
              <article key={section.title}>
                <p className="mono-label">{String(index + 1).padStart(2, "0")}</p>
                <h2 className="mt-3 text-xl font-semibold">{section.title}</h2>
                <p className="body-copy mt-3">{section.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="page-shell">
            <SectionHeading eyebrow={dict.aboutPage.title} title={dict.aboutPage.principlesTitle} />
            <ul className="mt-10 grid gap-5 sm:grid-cols-2">
              {dict.aboutPage.principles.map((principle) => (
                <li key={principle.title} className="surface-panel p-6">
                  <h3 className="text-base font-semibold">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{principle.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="page-shell">
            <SectionHeading eyebrow={dict.nav.divisions} title={dict.aboutPage.divisionsTitle} />
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {divisions.map((division) => (
                <li key={division.id}>
                  <Link
                    href={localeHref(locale, division.path)}
                    className="group flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between"
                    style={{ ["--accent-division" as string]: `var(--div-${division.id})` }}
                  >
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-division)]" />
                      <span className="text-base font-medium transition-colors group-hover:text-[var(--accent-division)]">
                        {division.name}
                      </span>
                      <span className="hidden text-sm text-muted sm:inline">— {division.tagline[locale]}</span>
                    </span>
                    <span className="mono-label">{division.index}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-12">
              <h2 className="title-lg">{dict.aboutPage.ctaTitle}</h2>
              <p className="body-copy mt-3 max-w-prose">{dict.aboutPage.ctaBody}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={localeHref(locale, "/products")} className="btn btn-solid">
                  {dict.actions.viewProducts}
                </Link>
                <Link href={localeHref(locale, "/projects")} className="btn">
                  {dict.actions.viewProjects}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
