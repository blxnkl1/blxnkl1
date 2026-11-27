import Link from "next/link";
import ProductCard from "@/components/cards/ProductCard";
import PageHero from "@/components/ui/PageHero";
import ParticleBackground from "@/components/visual/ParticleBackground";
import { PRODUCTS_SHAPES } from "@/components/visual/shapes";
import { divisions } from "@/content/divisions";
import { products } from "@/content/products";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import { formatCount } from "@/i18n/text";

export default function ProductsView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const draft = products.some((product) => product.review === "draft");

  return (
    <>
      <ParticleBackground shapes={PRODUCTS_SHAPES} />
      <PageHero
        eyebrow={`${dict.meta.siteName} / ${dict.productsPage.title}`}
        title={dict.productsPage.title}
        description={dict.productsPage.description}
      >
        <div className="mt-8 flex flex-wrap gap-2">
          {divisions.map((division) => {
            const count = products.filter((product) => product.division === division.id).length;
            return (
              <Link
                key={division.id}
                href={localeHref(locale, division.path)}
                className="filter-chip"
                style={{ ["--accent-division" as string]: `var(--div-${division.id})` }}
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-division)]" />
                {division.name}
                <span className="text-faint">{formatCount(count, locale)}</span>
              </Link>
            );
          })}
        </div>
      </PageHero>

      <div className="section-veil">
        <section className="section">
          <div className="page-shell">
            {products.length === 0 ? (
              <p className="text-sm text-muted">{dict.productsPage.empty}</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {products.map((product) => (
                  <ProductCard key={product.slug} product={product} locale={locale} dict={dict} />
                ))}
              </div>
            )}

            {draft && (
              <p className="mt-6 flex items-start gap-2 border-t border-line pt-5 text-xs leading-relaxed text-faint">
                <span aria-hidden="true" className="mt-0.5">
                  ○
                </span>
                {dict.productsPage.draftNotice}
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
