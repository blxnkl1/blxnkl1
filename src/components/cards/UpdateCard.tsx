import Link from "next/link";
import type { UpdateEntry } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { formatDate, pick } from "@/i18n/text";

interface UpdateCardProps {
  update: UpdateEntry;
  locale: Locale;
  dict: Dictionary;
  /** Render the published body (updates page) or just the summary (home). */
  full?: boolean;
}

export default function UpdateCard({ update, locale, dict, full = false }: UpdateCardProps) {
  return (
    <article className="card p-6 md:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <time dateTime={update.date} className="mono-label">
          {formatDate(update.date, locale)}
        </time>
        <span className="chip">{dict.updateKinds[update.kind]}</span>
      </div>

      <h3 className="mt-4 text-xl font-semibold leading-snug">{pick(update.title, locale)}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted">{pick(update.summary, locale)}</p>

      {full &&
        pick(update.body, locale).map((paragraph, index) => (
          <p key={index} className="mt-4 text-sm leading-relaxed text-muted">
            {paragraph}
          </p>
        ))}

      {update.links && update.links.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-4">
          {update.links.map((link) => (
            <li key={link.href}>
              <Link
                href={localeHref(locale, link.href)}
                className="link-underline font-mono text-[10px] uppercase tracking-[0.14em] text-primary"
              >
                {pick(link.label, locale)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
