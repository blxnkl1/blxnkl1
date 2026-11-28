import type { ReactNode } from "react";
import ChromeGate from "@/components/layout/ChromeGate";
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

/** Shared page chrome for both root layouts. The home route is handled by the
 * narrative experience and deliberately has no catalogue header/footer. */
export default function SiteChrome({ locale, dict, children }: SiteChromeProps) {
  return (
    <ChromeGate
      header={<SiteHeader locale={locale} dict={dict} githubUrl={siteConfig.github} />}
      footer={<SiteFooter locale={locale} dict={dict} />}
      skip={
        <a href="#main" className="skip-link">
          {dict.nav.skip}
        </a>
      }
    >
      {children}
    </ChromeGate>
  );
}
