import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import { ReviewChip, StatusChip } from "@/components/ui/Chips";
import { getDivision } from "@/content/divisions";
import type { Product } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";

interface ProductCardProps {
  product: Product;
  locale: Locale;
  dict: Dictionary;
}

export default function ProductCard({ product, locale, dict }: ProductCardProps) {
  const division = getDivision(product.division);
  const href = localeHref(locale, `/products/${product.slug}`);

  return (
    <article
      className="card card-interactive flex h-full flex-col p-6"
      style={{ ["--accent-division" as string]: `var(--div-${division.id})` }}
    >
      <div className="flex items-start gap-4">
        <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line bg-elevated">
          <BrandMark className="absolute h-6 w-6 text-[var(--accent-division)] opacity-25" strokeWidth={7} />
          <span className="text-lg font-semibold text-fg">{product.name.charAt(0)}</span>
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-tight">
            <Link href={href} className="link-underline">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{division.name}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <StatusChip status={product.status} dict={dict} />
        <ReviewChip review={product.review} dict={dict} />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted">{product.summary[locale]}</p>

      <div className="mt-auto flex items-center justify-between pt-6">
        <Link
          href={href}
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-division)]"
        >
          {dict.actions.openProduct}
          <span aria-hidden="true" className="rtl:rotate-180">→</span>
        </Link>
        {product.links?.website && (
          <a
            href={product.links.website}
            target="_blank"
            rel="noreferrer noopener"
            className="text-xs text-faint hover:text-fg"
          >
            {dict.labels.website} ↗
          </a>
        )}
      </div>
    </article>
  );
}
