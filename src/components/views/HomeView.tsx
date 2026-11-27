import SectionNav from "@/components/layout/SectionNav";
import ParticleBackground from "@/components/visual/ParticleBackground";
import { HOME_SCROLL_STOPS, HOME_SHAPES } from "@/components/visual/shapes";
import HomeHero from "@/components/home/HomeHero";
import {
  AboutSection,
  DivisionsSection,
  FeaturedProductsSection,
  ProjectsPreviewSection,
  ResearchSection,
  UpdatesSection,
} from "@/components/home/Sections";
import { getUpdates } from "@/lib/cms";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

export default async function HomeView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { entries } = await getUpdates(2);

  return (
    <>
      <ParticleBackground shapes={HOME_SHAPES} scrollStops={HOME_SCROLL_STOPS} variant="hero" />
      <HomeHero locale={locale} dict={dict} />
      <SectionNav
        label={dict.sectionNav.label}
        items={[
          { id: "divisions", label: dict.nav.divisions },
          { id: "products", label: dict.nav.products },
          { id: "projects", label: dict.nav.projects },
          { id: "research", label: dict.sectionNav.research },
          { id: "about", label: dict.nav.about },
          { id: "updates", label: dict.nav.updates },
        ]}
      />
      <DivisionsSection locale={locale} dict={dict} />
      <FeaturedProductsSection locale={locale} dict={dict} />
      <ProjectsPreviewSection locale={locale} dict={dict} />
      <ResearchSection locale={locale} dict={dict} />
      <AboutSection locale={locale} dict={dict} />
      <UpdatesSection locale={locale} dict={dict} updates={entries} />
    </>
  );
}
