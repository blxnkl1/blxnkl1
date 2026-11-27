import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import DivisionCard from "@/components/cards/DivisionCard";
import ProductCard from "@/components/cards/ProductCard";
import ProjectCard from "@/components/cards/ProjectCard";
import UpdateCard from "@/components/cards/UpdateCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { divisions } from "@/content/divisions";
import { products } from "@/content/products";
import { projects } from "@/content/projects";
import type { UpdateEntry } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";

export function DivisionsSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section id="divisions" className="section section-veil scroll-mt-32">
      <div className="page-shell">
        <SectionHeading
          eyebrow={dict.home.divisions.eyebrow}
          title={dict.home.divisions.title}
          description={dict.home.divisions.description}
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {divisions.map((division) => (
            <DivisionCard key={division.id} division={division} locale={locale} dict={dict} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedProductsSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const featured = products.filter((product) => product.featured);
  const shown = featured.length > 0 ? featured : products;

  return (
    <section id="products" className="section section-veil scroll-mt-32">
      <div className="page-shell">
        <SectionHeading
          eyebrow={dict.home.products.eyebrow}
          title={dict.home.products.title}
          description={dict.home.products.description}
          action={
            <Link href={localeHref(locale, "/products")} className="btn">
              {dict.home.products.cta}
            </Link>
          }
        />

        {shown.length === 0 ? (
          <p className="mt-10 text-sm text-muted">{dict.productsPage.empty}</p>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {shown.map((product) => (
              <ProductCard key={product.slug} product={product} locale={locale} dict={dict} />
            ))}
          </div>
        )}

        {shown.some((product) => product.review === "draft") && (
          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-faint">
            <span aria-hidden="true" className="mt-0.5">○</span>
            {dict.productsPage.draftNotice}
          </p>
        )}
      </div>
    </section>
  );
}

export function ProjectsPreviewSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section id="projects" className="section section-veil scroll-mt-32">
      <div className="page-shell">
        <SectionHeading
          eyebrow={dict.home.projects.eyebrow}
          title={dict.home.projects.title}
          description={dict.home.projects.description}
          action={
            <Link href={localeHref(locale, "/projects")} className="btn">
              {dict.home.projects.cta}
            </Link>
          }
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} locale={locale} dict={dict} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ResearchSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section id="research" className="section section-veil scroll-mt-32">
      <div className="page-shell">
        <SectionHeading
          eyebrow={dict.home.research.eyebrow}
          title={dict.home.research.title}
          description={dict.home.research.description}
          action={
            <Link href={localeHref(locale, "/labs")} className="btn">
              blxnkl1 labs
              <span aria-hidden="true" className="rtl:rotate-180">→</span>
            </Link>
          }
        />

        <ol className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-3">
          {dict.home.research.points.map((point, index) => (
            <li key={point.title} className="border-t border-line pt-5">
              <span className="mono-label">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-lg font-medium">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{point.body}</p>
            </li>
          ))}
        </ol>

        <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
          {dict.home.research.note}
        </p>
      </div>
    </section>
  );
}

export function AboutSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section id="about" className="section section-veil scroll-mt-32">
      <div className="page-shell grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="opacity-25">
            <BrandMark className="h-24 w-24 text-primary" strokeWidth={4} />
          </div>
          <p className="eyebrow mt-8">{dict.home.about.eyebrow}</p>
        </div>

        <div className="lg:col-span-8">
          <h2 className="title-lg">{dict.home.about.title}</h2>
          <div className="mt-6 space-y-4">
            {dict.home.about.paragraphs.map((paragraph) => (
              <p key={paragraph} className="body-copy max-w-prose">
                {paragraph}
              </p>
            ))}
          </div>
          <Link href={localeHref(locale, "/about")} className="btn mt-8">
            {dict.home.about.cta}
            <span aria-hidden="true" className="rtl:rotate-180">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function UpdatesSection({
  locale,
  dict,
  updates,
}: {
  locale: Locale;
  dict: Dictionary;
  updates: UpdateEntry[];
}) {
  return (
    <section id="updates" className="section section-veil scroll-mt-32">
      <div className="page-shell">
        <SectionHeading
          eyebrow={dict.home.updates.eyebrow}
          title={dict.home.updates.title}
          description={dict.home.updates.description}
          action={
            <Link href={localeHref(locale, "/updates")} className="btn">
              {dict.home.updates.cta}
            </Link>
          }
        />

        {updates.length === 0 ? (
          <p className="mt-10 text-sm text-muted">{dict.home.updates.empty}</p>
        ) : (
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {updates.map((update) => (
              <UpdateCard key={update.slug} update={update} locale={locale} dict={dict} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
