import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/cards/ProductCard";
import ProjectCard from "@/components/cards/ProjectCard";
import PageHero from "@/components/ui/PageHero";
import SectionNav from "@/components/layout/SectionNav";
import ParticleBackground from "@/components/visual/ParticleBackground";
import { divisions, getDivision } from "@/content/divisions";
import { products } from "@/content/products";
import { projects } from "@/content/projects";
import type { DivisionId } from "@/content/types";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import { pickList } from "@/i18n/text";

// Stable module-level array keeps the particle buffers memoised.
const shapeFor = (id: DivisionId) => getDivision(id).shape;

export default function DivisionView({ locale, divisionId }: { locale: Locale; divisionId: DivisionId }) {
  const dict = getDictionary(locale);
  const division = getDivision(divisionId);
  const accent = `var(--div-${division.id})`;
  const divisionProducts = products.filter((product) => product.division === division.id);
  const divisionProjects = projects.filter((project) => project.division === division.id);
  const others = divisions.filter((item) => item.id !== division.id);

  return (
    <>
      <ParticleBackground shapes={[shapeFor(divisionId)]} />

      <div style={{ ["--accent-division" as string]: accent }}>
        <PageHero
          eyebrow={`${dict.divisionPage.eyebrow} ${division.index}`}
          title={division.name}
          description={division.description[locale]}
        >
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Image
              src={`/brand/blxnkl1-${division.id}.webp`}
              alt=""
              width={256}
              height={256}
              priority
              className="division-logo h-9 w-9 object-contain"
            />
            <p className="text-base text-[var(--accent-division)] md:text-lg">{division.tagline[locale]}</p>
          </div>

          <div className="mt-10">
            <p className="mono-label">{dict.divisionPage.focusTitle}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {pickList(division.focus, locale).map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </PageHero>

        <SectionNav
          label={dict.sectionNav.label}
          items={[
            { id: "division-products", label: dict.nav.products },
            { id: "division-projects", label: dict.nav.projects },
            { id: "division-explore", label: dict.sectionNav.explore },
          ]}
        />

        <div className="section-veil">
          <section id="division-products" className="section scroll-mt-32">
            <div className="page-shell">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <h2 className="title-lg">{dict.divisionPage.productsTitle}</h2>
                <Link href={localeHref(locale, "/products")} className="btn">
                  {dict.actions.viewProducts}
                </Link>
              </div>
              {divisionProducts.length === 0 ? (
                <p className="mt-8 text-sm text-muted">{dict.divisionPage.emptyProducts}</p>
              ) : (
                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  {divisionProducts.map((product) => (
                    <ProductCard key={product.slug} product={product} locale={locale} dict={dict} />
                  ))}
                </div>
              )}
            </div>
          </section>

          <section id="division-projects" className="section scroll-mt-32">
            <div className="page-shell">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <h2 className="title-lg">{dict.divisionPage.projectsTitle}</h2>
                <Link href={localeHref(locale, "/projects")} className="btn">
                  {dict.actions.viewProjects}
                </Link>
              </div>
              {divisionProjects.length === 0 ? (
                <p className="mt-8 text-sm text-muted">{dict.divisionPage.emptyProjects}</p>
              ) : (
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {divisionProjects.map((project) => (
                    <ProjectCard key={project.slug} project={project} locale={locale} dict={dict} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <section id="division-explore" className="section scroll-mt-32">
          <div className="page-shell">
            <h2 className="title-lg">{dict.divisionPage.ctaTitle}</h2>
            <p className="body-copy mt-3 max-w-prose">{dict.divisionPage.ctaBody}</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {others.map((item) => (
                <li key={item.id} style={{ ["--accent-division" as string]: `var(--div-${item.id})` }}>
                  <Link
                    href={localeHref(locale, item.path)}
                    className="card card-interactive flex items-center justify-between gap-3 p-5"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-division)]" />
                      {item.name}
                    </span>
                    <span aria-hidden="true" className="text-faint rtl:rotate-180">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={localeHref(locale, "/#divisions")} className="btn mt-8">
              {dict.divisionPage.ctaButton}
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
