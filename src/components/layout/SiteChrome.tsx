import type { ReactNode } from "react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { siteConfig } from "@/lib/site";

interface SiteChromeProps {
  locale: Locale;
  dict: Dictionary;
  children: ReactNode;
}

/** Shared page chrome for both root layouts (header, skip link, footer). */
export default function SiteChrome({ locale, dict, children }: SiteChromeProps) {
  return (
    <>
      <a href="#main" className="skip-link">
        {dict.nav.skip}
      </a>
      <SiteHeader locale={locale} dict={dict} githubUrl={siteConfig.github} />
      <main id="main">{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </>
  );
}
