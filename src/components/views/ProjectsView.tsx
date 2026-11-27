import PageHero from "@/components/ui/PageHero";
import ProjectExplorer from "@/components/projects/ProjectExplorer";
import ParticleBackground from "@/components/visual/ParticleBackground";
import { PROJECTS_SHAPES } from "@/components/visual/shapes";
import { products } from "@/content/products";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

export default function ProjectsView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  // The index covers every public entry: product-backed and project-only.
  const entries: Project[] = [...products, ...projects];

  return (
    <>
      <ParticleBackground shapes={PROJECTS_SHAPES} />
      <PageHero
        eyebrow={`${dict.meta.siteName} / ${dict.projectsPage.title}`}
        title={dict.projectsPage.title}
        description={dict.projectsPage.description}
      />

      <div className="section-veil">
        <section className="section">
          <div className="page-shell">
            {entries.length === 0 ? (
              <p className="text-sm text-muted">{dict.projectsPage.noEntries}</p>
            ) : (
              <ProjectExplorer entries={entries} locale={locale} dict={dict} />
            )}

            <p className="mt-8 border-t border-line pt-5 text-xs leading-relaxed text-faint">
              {dict.projectsPage.draftNotice}
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
