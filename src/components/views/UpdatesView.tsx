import UpdateCard from "@/components/cards/UpdateCard";
import PageHero from "@/components/ui/PageHero";
import ParticleBackground from "@/components/visual/ParticleBackground";
import { UPDATES_SHAPES } from "@/components/visual/shapes";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { getUpdates } from "@/lib/cms";

export default async function UpdatesView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { entries } = await getUpdates();

  return (
    <>
      <ParticleBackground shapes={UPDATES_SHAPES} />
      <PageHero
        eyebrow={`${dict.meta.siteName} / ${dict.updatesPage.title}`}
        title={dict.updatesPage.title}
        description={dict.updatesPage.description}
      />

      <div className="section-veil">
        <section className="section">
          <div className="page-shell">
            {entries.length === 0 ? (
              <div className="surface-panel p-10 text-center">
                <p className="text-sm text-muted">{dict.updatesPage.empty}</p>
                <p className="mt-2 text-xs text-faint">{dict.updatesPage.emptyHint}</p>
              </div>
            ) : (
              <div className="mx-auto flex max-w-3xl flex-col gap-5">
                {entries.map((update) => (
                  <UpdateCard key={update.slug} update={update} locale={locale} dict={dict} full />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
