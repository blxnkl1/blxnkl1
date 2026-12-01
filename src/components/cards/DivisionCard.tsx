import Link from "next/link";
import Image from "next/image";
import type { Division } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { pickList } from "@/i18n/text";

interface DivisionCardProps {
  division: Division;
  locale: Locale;
  dict: Dictionary;
}

export default function DivisionCard({ division, locale, dict }: DivisionCardProps) {
  const focus = pickList(division.focus, locale).slice(0, 2);

  return (
    <Link
      href={localeHref(locale, division.path)}
      className="card card-interactive group flex h-full flex-col p-6 md:p-7"
      style={{ ["--accent-division" as string]: `var(--div-${division.id})` }}
    >
      <div className="flex items-start justify-between">
        <span className="mono-label">{division.index}</span>
        <Image
          src={`/brand/blxnkl1-${division.id}.webp`}
          alt=""
          width={256}
          height={256}
          className="division-logo h-6 w-6 shrink-0 object-contain opacity-80 transition-opacity group-hover:opacity-100"
        />
      </div>

      <div className="mt-8">
        <span className="accent-rule block" />
        <h3 className="mt-4 text-xl font-semibold tracking-[-0.01em]">{division.name}</h3>
        <p className="mt-2 text-sm text-[var(--accent-division)]">{division.tagline[locale]}</p>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted">{division.description[locale]}</p>

      <div className="mt-auto pt-6">
        <ul className="flex flex-wrap gap-1.5">
          {focus.map((item) => (
            <li key={item} className="chip">
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-center gap-2 text-xs text-faint transition-colors group-hover:text-[var(--accent-division)]">
          {dict.actions.viewDivision}
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
          >
            →
          </span>
        </p>
      </div>
    </Link>
  );
}
