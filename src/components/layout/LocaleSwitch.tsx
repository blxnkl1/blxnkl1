"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeMeta, locales, swapLocalePath, type Locale } from "@/i18n/config";

interface LocaleSwitchProps {
  locale: Locale;
  label: string;
}

/**
 * Switches to the same page in the other locale. The pathname is rewritten
 * (rather than linking home) so visitors keep the page they were reading.
 */
export default function LocaleSwitch({ locale, label }: LocaleSwitchProps) {
  const pathname = usePathname() ?? "/";

  return (
    <nav aria-label={label} className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em]">
      {locales.map((target, index) => (
        <span key={target} className="flex items-center gap-1">
          {index > 0 && <span aria-hidden="true" className="text-faint">/</span>}
          <Link
            href={swapLocalePath(pathname, target)}
            hrefLang={localeMeta[target].htmlLang}
            lang={localeMeta[target].htmlLang}
            aria-current={target === locale ? "true" : undefined}
            className={`rounded px-1 py-0.5 transition-colors ${
              target === locale ? "text-fg" : "text-faint hover:text-primary"
            }`}
          >
            {localeMeta[target].shortLabel}
          </Link>
        </span>
      ))}
    </nav>
  );
}
