import Link from "next/link";
import { notFound } from "next/navigation";
import BrandMark from "@/components/brand/BrandMark";
import { ReviewChip, StatusChip, TypeChip } from "@/components/ui/Chips";
import PageHero from "@/components/ui/PageHero";
import ParticleBackground from "@/components/visual/ParticleBackground";
import { getDivision } from "@/content/divisions";
import { getProduct } from "@/content/products";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";

interface ProductViewProps {
  locale: Locale;
  slug: string;
}

export default function ProductView({ locale, slug }: ProductViewProps) {
  const dict = getDictionary(locale);
  const product = getProduct(slug);
  if (!product) notFound();

  const division = getDivision(product.division);
  const accent = `var(--div-${division.id})`;

  return (
    <>
      <ParticleBackground shapes={["grid"]} />

      <div style={{ ["--accent-division" as string]: accent }}>
        <div className="page-shell pt-10">
          <Link
            href={localeHref(locale, "/products")}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-faint transition-colors hover:text-primary"
          >
            <span aria-hidden="true" className="rtl:rotate-180">←</span>
            {dict.productPage.back}
          </Link>
        </div>

        <PageHero eyebrow={division.name} title={product.name}>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <StatusChip status={product.status} dict={dict} />
            <TypeChip type={product.type} dict={dict} />
            <ReviewChip review={product.review} dict={dict} />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="surface-panel p-6 md:p-8">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  {dict.productPage.aboutTitle}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted">{product.summary[locale]}</p>
                {product.review === "draft" && (
                  <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-faint">
                    {dict.productPage.pendingDescription} {dict.labels.draftBody}
                  </p>
                )}
              </div>
            </div>

            <aside className="space-y-4 lg:col-span-5">
              <div className="surface-panel p-6">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  {dict.productPage.divisionTitle}
                </h2>
                <Link
                  href={localeHref(locale, division.path)}
                  className="mt-3 inline-flex items-center gap-2.5 text-sm font-medium"
                >
                  <BrandMark className="h-6 w-6 text-[var(--accent-division)]" strokeWidth={7} />
                  {division.name}
                  <span aria-hidden="true" className="text-faint rtl:rotate-180">
                    →
                  </span>
                </Link>
              </div>

              <div className="surface-panel p-6">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  {dict.productPage.linksTitle}
                </h2>
                {product.links?.website || product.links?.repository ? (
                  <ul className="mt-3 space-y-2 text-sm">
                    {product.links.website && (
                      <li>
                        <a href={product.links.website} target="_blank" rel="noreferrer noopener" className="link-underline">
                          {dict.labels.website} ↗
                        </a>
                      </li>
                    )}
                    {product.links.repository && (
                      <li>
                        <a
                          href={product.links.repository}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="link-underline"
                        >
                          {dict.labels.repository} ↗
                        </a>
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-muted">{dict.productPage.noLinks}</p>
                )}
              </div>
            </aside>
          </div>
        </PageHero>
      </div>
    </>
  );
}
